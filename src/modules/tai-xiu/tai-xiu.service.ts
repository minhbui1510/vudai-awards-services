
import { Injectable, Logger, Inject, forwardRef, BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { GameSession, GameSessionStatus } from './entities/game-session.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Bet, BetStatus, BetType } from './entities/bet.entity';
import { User } from '../../entities/user.entity';
import { CreateBetDto } from './dto/create-bet.dto';
import { SchedulerRegistry, Cron, Interval } from '@nestjs/schedule';
import { TaiXiuGateway } from './tai-xiu.gateway';


@Injectable()
export class TaiXiuService {
    private readonly logger = new Logger(TaiXiuService.name);
    private currentGame: GameSession | null = null;
    private readonly SESSION_DURATION = 60000; // 60 seconds
    private readonly BETTING_DURATION = 45000; // 45 seconds

    constructor(
        @InjectRepository(GameSession)
        private readonly sessionRepo: Repository<GameSession>,
        @InjectRepository(Bet)
        private readonly betRepo: Repository<Bet>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        private readonly dataSource: DataSource,
        @Inject(forwardRef(() => TaiXiuGateway))
        private readonly taiXiuGateway: TaiXiuGateway,
    ) { }


    async onModuleInit() {
        this.logger.log('Starting Tai Xiu Game Loop...');
        await this.startNewSession();
    }

    // --- GAME LOGIC ---

    async startNewSession() {
        try {
            // 1. Kết thúc phiên cũ nếu có
            if (this.currentGame) {
                // Logic kết thúc đã được chạy riêng
            }

            // 2. Tạo phiên mới
            const session = new GameSession();
            session.startTime = new Date();
            session.status = GameSessionStatus.BETTING;
            this.currentGame = await this.sessionRepo.save(session);

            this.logger.log(`New session started: #${this.currentGame.id}`);

            // Emit start event
            this.taiXiuGateway.broadcast('session_start', {
                session: this.currentGame,
                endTime: new Date(Date.now() + this.BETTING_DURATION)
            });

            // Start countdown loop
            let timeLeft = this.BETTING_DURATION / 1000;
            const countdownInterval = setInterval(() => {
                timeLeft--;
                this.taiXiuGateway.broadcast('countdown', { timeLeft });
                if (timeLeft <= 0) {
                    clearInterval(countdownInterval);
                }
            }, 1000);


            // 3. Đặt lịch kết thúc đặt cược sau 45s
            setTimeout(() => {
                this.startCalculating();
            }, this.BETTING_DURATION);

        } catch (error) {
            this.logger.error('Error starting new session', error);
            // Retry logic could be added here
        }
    }

    async startCalculating() {
        if (!this.currentGame) return;

        this.logger.log(`Session #${this.currentGame.id}: Calculating results...`);

        // Cập nhật trạng thái
        this.currentGame.status = GameSessionStatus.CALCULATING;
        await this.sessionRepo.save(this.currentGame);

        // Lắc xúc xắc (Random 3 viên, mỗi viên 1-6)
        const dice1 = Math.floor(Math.random() * 6) + 1;
        const dice2 = Math.floor(Math.random() * 6) + 1;
        const dice3 = Math.floor(Math.random() * 6) + 1;
        const totalPoint = dice1 + dice2 + dice3;

        // Cập nhật kết quả vào DB
        this.currentGame.dice1 = dice1;
        this.currentGame.dice2 = dice2;
        this.currentGame.dice3 = dice3;
        this.currentGame.totalPoint = totalPoint;
        this.currentGame.endTime = new Date();
        this.currentGame.status = GameSessionStatus.FINISHED;
        await this.sessionRepo.save(this.currentGame);

        // Emit result
        this.taiXiuGateway.broadcast('session_result', {
            dice1, dice2, dice3, totalPoint,
            session: this.currentGame
        });

        // Xử lý trả thưởng
        await this.processPayouts(this.currentGame);

        // Bắt đầu phiên mới sau 15s (tương ứng với kết thúc chu kỳ 60s từ lúc start)
        // Thời gian phiên calculating là 15s (60s - 45s)
        setTimeout(() => {
            this.startNewSession();
        }, this.SESSION_DURATION - this.BETTING_DURATION);
    }

    // --- TRANSACTIONAL BETTING ---

    async placeBet(userId: number, createBetDto: CreateBetDto) {
        const { betType, amount } = createBetDto;

        // Sử dụng Transaction để đảm bảo tính nhất quán dữ liệu tiền tệ
        const savedBet = await this.dataSource.transaction(async (manager) => {
            // 1. Kiểm tra session hiện tại
            if (!this.currentGame || this.currentGame.status !== GameSessionStatus.BETTING) {
                throw new BadRequestException('Hiện tại không trong thời gian đặt cược.');
            }

            // 2. Lock user row để tránh race condition
            const user = await manager.findOne(User, {
                where: { id: userId },
                lock: { mode: 'pessimistic_write' }
            });

            if (!user) throw new NotFoundException('User not found');
            if (Number(user.balance) < amount) throw new BadRequestException('Số dư không đủ');

            // 3. Trừ tiền user
            user.balance = Number(user.balance) - amount;
            await manager.save(user);

            // 4. Tạo record cược
            const bet = new Bet();
            bet.user = user;
            bet.session = this.currentGame!;
            bet.betType = betType;
            bet.amount = amount;
            bet.status = BetStatus.PENDING;

            return await manager.save(Bet, bet);
        });

        // Calculate and emit new totals to all clients
        const totals = await this.getCurrentSessionTotals();
        this.taiXiuGateway.broadcast('bet_update', totals);

        return savedBet;
    }

    async getCurrentSessionTotals() {
        if (!this.currentGame) return { totalTai: 0, totalXiu: 0 };

        const result = await this.betRepo.createQueryBuilder('bet')
            .select('SUM(CASE WHEN bet.bet_type = :tai THEN bet.amount ELSE 0 END)', 'totalTai')
            .addSelect('SUM(CASE WHEN bet.bet_type = :xiu THEN bet.amount ELSE 0 END)', 'totalXiu')
            .where('bet.session_id = :sessionId', { sessionId: this.currentGame.id })
            .setParameters({ tai: BetType.TAI, xiu: BetType.XIU })
            .getRawOne();

        return {
            totalTai: Number(result.totalTai) || 0,
            totalXiu: Number(result.totalXiu) || 0
        };
    }

    // --- PAYOUT LOGIC ---

    private async processPayouts(session: GameSession) {
        const totalPoint = session.totalPoint;
        // Quy tắc: 
        // - TÀI: Tổng điểm 11-17 (Trừ trường hợp 3 con giống nhau? Game này đơn giản, bỏ qua bão nếu user không yêu cầu)
        // - XỈU: Tổng điểm 4-10
        // - Bão (3 mặt giống nhau): Thường nhà cái ăn hết nếu chỉ đánh Tài/Xỉu.
        // Ở đây ta làm đơn giản: 
        // - Tài thắng nếu > 10
        // - Xỉu thắng nếu <= 10

        // Nếu muốn chuẩn: 
        // - Xỉu: 4-10
        // - Tài: 11-17
        // - (3, 18 là Bão, nhưng 3 viên nên max 18, min 3. Nếu ra bộ 3 giống nhau thường tính là thua hết Tài Xỉu)
        // Tạm thời logic đơn giản:
        // User thắng nhận lại amount * 2 (1 ăn 1)

        let winningType: BetType | null = null;
        if (totalPoint >= 11 && totalPoint <= 17) winningType = BetType.TAI;
        if (totalPoint >= 4 && totalPoint <= 10) winningType = BetType.XIU;

        // Nếu 3 xúc xắc giống nhau (Bão) -> Nhà cái ăn hết (Option nâng cao, tạm bỏ qua để dễ test)

        if (!winningType) return; // Trường hợp đặc biệt (3, 18?)

        // Lấy tất cả các cược PENDING của session này
        const bets = await this.betRepo.find({
            where: { session: { id: session.id }, status: BetStatus.PENDING },
            relations: ['user']
        });

        for (const bet of bets) {
            if (bet.betType === winningType) {
                // Thắng
                await this.dataSource.transaction(async (manager) => {
                    const user = await manager.findOne(User, {
                        where: { id: bet.user.id },
                        lock: { mode: 'pessimistic_write' }
                    });

                    if (user) {
                        const winnings = Number(bet.amount) * 2; // Tỷ lệ 1:1
                        user.balance = Number(user.balance) + winnings;
                        await manager.save(user);

                        bet.status = BetStatus.WON;
                        bet.payout = winnings;
                    }
                });
            } else {
                // Thua
                bet.status = BetStatus.LOST;
                bet.payout = 0;
            }
            await this.betRepo.save(bet);
        }

        this.logger.log(`Payouts processed for session #${session.id}. Result: ${winningType}`);
    }

    async getGameStatus() {
        const totals = await this.getCurrentSessionTotals();
        return {
            session: this.currentGame,
            serverTime: new Date(),
            ...totals
        };
    }

    async getHistory() {
        return this.sessionRepo.find({
            order: { createdAt: 'DESC' },
            take: 20
        });
    }
}
