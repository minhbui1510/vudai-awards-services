import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateVoteDto } from './dto/create-vote.dto';
import { Vote } from '../../entities/vote.entity';
import { Award } from '../../entities/award.entity';
import { AwardResultDto } from './dto/vote-response.dto';

@Injectable()
export class VoteService {
  constructor(
    @InjectRepository(Vote)
    private readonly voteRepository: Repository<Vote>,

    @InjectRepository(Award)
    private readonly awardRepository: Repository<Award>,

    private dataSource: DataSource,
  ) {}

  async vote(payload: CreateVoteDto) {
    const { voterId, awardId, candidateIds } = payload;

    // 1. Validate số lượng (Quan trọng)
    const award = await this.awardRepository.findOneBy({ id: awardId });
    if (!award) {
      throw new NotFoundException(
        `Giải thưởng với ID ${awardId} không tồn tại.`,
      );
    }
    if (candidateIds.length > award?.maxVotes) {
      throw new BadRequestException(
        `Chỉ được bầu tối đa ${award.maxVotes} người.`,
      );
    }

    // 2. Dùng Transaction để đảm bảo an toàn
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Bước 1: Xóa cũ (Dùng manager của queryRunner)
      await queryRunner.manager.delete(Vote, { awardId, voterId });

      // Bước 2: Chuẩn bị data mới
      const newVotes = candidateIds.map((id) =>
        this.voteRepository.create({
          // Nên dùng create để trigger các logic mặc định nếu có
          voterId,
          awardId,
          candidateId: id,
        }),
      );

      // Bước 3: Insert mới
      await queryRunner.manager.save(newVotes);

      // Nếu ok hết thì chốt đơn
      await queryRunner.commitTransaction();

      return { success: true };
    } catch (e) {
      // Nếu lỗi -> Hoàn tác lại việc xóa (Rollback)
      await queryRunner.rollbackTransaction();

      // Ném lỗi ra để Controller bắt được và báo về FE (400/500)
      throw new InternalServerErrorException(e);
    } finally {
      // Luôn phải giải phóng kết nối
      await queryRunner.release();
    }
  }
  // 2. GET MY VOTES: Xem danh sách mình đã bầu trong giải này
  async findMyVotes(awardId: number, voterId: number): Promise<Vote[]> {
    return this.voteRepository.find({
      where: { awardId, voterId },
      relations: ['candidate'], // Lấy thông tin người mình đã bầu
      order: { createdAt: 'DESC' },
    });
  }

  // 3. STATS: Thống kê kết quả (Giữ nguyên)
  async getAwardResults(awardId: number): Promise<AwardResultDto[]> {
    const results = await this.voteRepository
      .createQueryBuilder('vote')
      .select('vote.candidateId', 'candidateId')
      .addSelect('COUNT(vote.id)', 'totalVotes')
      .leftJoin('vote.candidate', 'user')
      .addSelect('user.name', 'candidateName')
      .addSelect('user.avatarUrl', 'candidateAvatar')
      .where('vote.awardId = :awardId', { awardId })
      .groupBy('vote.candidateId')
      .addGroupBy('user.name')
      .addGroupBy('user.avatarUrl')
      .orderBy('"totalVotes"', 'DESC')
      .limit(3)
      .getRawMany();

    return results.sort(() => Math.random() - 0.5) as AwardResultDto[];
  }
}
