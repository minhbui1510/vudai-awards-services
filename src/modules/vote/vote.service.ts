import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Vote } from '../../entities/vote.entity';
import { Award } from '../../entities/award.entity';
import {
  CreateCandidateVoteDto,
  CreatePerformanceVoteDto,
} from './dto/create-vote.dto';
import {
  CandidateResultDto,
  PerformanceResultDto,
  RawCandidateResult,
  RawPerformanceResult,
} from './dto/vote-response.dto';
import { PerformanceResponseDto } from '../performance/dto/performance-response.dto';
import { PerformanceEntity } from '../../entities/performance.entity';
import { shuffleArray } from '../../utils/sort.helper';

@Injectable()
export class VoteService {
  constructor(
    @InjectRepository(Vote)
    private readonly voteRepository: Repository<Vote>,
    @InjectRepository(Award)
    private readonly awardRepository: Repository<Award>,
    @InjectRepository(PerformanceEntity)
    private performanceRepository: Repository<PerformanceEntity>,
    private dataSource: DataSource,
  ) {}

  // ==========================================
  // PHẦN 1: BẦU CHỌN CHO ỨNG VIÊN (CANDIDATE)
  // ==========================================

  async voteForCandidate(payload: CreateCandidateVoteDto) {
    const { voterId, awardId, candidateIds } = payload;

    // 1. Kiểm tra giải thưởng tồn tại
    const award = await this.awardRepository.findOneBy({ id: awardId });
    if (!award) {
      throw new NotFoundException(
        `Giải thưởng với ID ${awardId} không tồn tại.`,
      );
    }

    // 2. Validate số lượng được phép bầu
    if (candidateIds.length > award.maxVotes) {
      throw new BadRequestException(
        `Giải này chỉ được bầu tối đa ${award.maxVotes} ứng viên.`,
      );
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // B1: Xóa phiếu cũ của user này TRONG GIẢI NÀY
      await queryRunner.manager.delete(Vote, { awardId, voterId });

      // B2: Tạo phiếu mới
      if (candidateIds.length > 0) {
        const newVotes = candidateIds.map((id) =>
          this.voteRepository.create({
            voterId,
            awardId,
            candidateId: id,
            performanceId: null, // Đảm bảo null
          }),
        );
        await queryRunner.manager.save(newVotes);
      }

      await queryRunner.commitTransaction();
      return { success: true, message: 'Bình chọn ứng viên thành công' };
    } catch (e) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException(e);
    } finally {
      await queryRunner.release();
    }
  }

  // Lấy kết quả bầu chọn Ứng viên (CẬP NHẬT LOGIC TIE-BREAK)
  async getCandidateResults(awardId: number): Promise<CandidateResultDto[]> {
    const rawResults = await this.voteRepository
      .createQueryBuilder('vote')
      .select('vote.candidateId', 'candidateId')
      .addSelect('COUNT(vote.id)', 'totalVotes')
      // Lấy thời gian vote mới nhất để so sánh khi bằng phiếu
      .addSelect('MAX(vote.created_at)', 'lastVoteTime')
      .leftJoin('vote.candidate', 'user')
      .addSelect('user.name', 'candidateName')
      .addSelect('user.avatarUrl', 'candidateAvatar')
      .where('vote.awardId = :awardId', { awardId })
      .andWhere('vote.candidateId IS NOT NULL') // Chỉ lấy vote cho người
      .groupBy('vote.candidateId')
      .addGroupBy('user.name')
      .addGroupBy('user.avatarUrl')
      .orderBy('"totalVotes"', 'DESC')
      // LOGIC MỚI: Nếu phiếu bằng nhau, ai đạt được mốc đó SỚM HƠN (ASC) thì đứng trước
      .addOrderBy('"lastVoteTime"', 'ASC')
      .limit(3) // Lấy top 3
      .getRawMany<RawCandidateResult>();

    // Map sang DTO
    const rankedResults: CandidateResultDto[] = rawResults.map(
      (item, index) => ({
        candidateId: item.candidateId,
        candidateName: item.candidateName,
        candidateAvatar: item.candidateAvatar,
        totalVotes: Number(item.totalVotes),
        rank: index + 1,
      }),
    );
    return shuffleArray(rankedResults);
  }

  // Xem tôi đã bầu ai trong giải này
  async getMyCandidateVotes(awardId: number, voterId: number): Promise<Vote[]> {
    return this.voteRepository.find({
      where: { awardId, voterId },
      relations: ['candidate'],
      order: { createdAt: 'DESC' },
    });
  }

  // ==========================================
  // PHẦN 2: BẦU CHỌN CHO TIẾT MỤC (PERFORMANCE)
  // ==========================================

  async voteForPerformance(payload: CreatePerformanceVoteDto) {
    const { voterId, performanceIds } = payload;
    const MAX_PERF_VOTES = 5;

    if (performanceIds.length > MAX_PERF_VOTES) {
      throw new BadRequestException(
        `Chỉ được bình chọn tối đa ${MAX_PERF_VOTES} tiết mục.`,
      );
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager
        .createQueryBuilder()
        .delete()
        .from(Vote)
        .where('voter_id = :voterId', { voterId })
        .andWhere('performance_id IS NOT NULL')
        .execute();

      if (performanceIds.length > 0) {
        const newVotes = performanceIds.map((id) =>
          this.voteRepository.create({
            voterId,
            awardId: null,
            candidateId: null,
            performanceId: id,
          }),
        );
        await queryRunner.manager.save(newVotes);
      }

      await queryRunner.commitTransaction();
      return { success: true, message: 'Bình chọn tiết mục thành công' };
    } catch (e) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException(e);
    } finally {
      await queryRunner.release();
    }
  }

  // Lấy kết quả bầu chọn Tiết mục (CẬP NHẬT LOGIC TIE-BREAK)
  async getPerformanceResults(): Promise<PerformanceResultDto[]> {
    // BƯỚC 1: Lấy thống kê số phiếu bầu
    const aggregatedVotes = await this.voteRepository
      .createQueryBuilder('vote')
      .select('vote.performanceId', 'performanceId')
      .addSelect('COUNT(vote.id)', 'totalVotes')
      // Thêm tiêu chí phụ: Thời gian đạt vote cuối cùng
      .addSelect('MAX(vote.created_at)', 'lastVoteTime')
      .where('vote.performanceId IS NOT NULL')
      .groupBy('vote.performanceId')
      .orderBy('"totalVotes"', 'DESC')
      // Ai đạt mốc phiếu này trước thì ưu tiên xếp trên
      .addOrderBy('"lastVoteTime"', 'ASC')
      .limit(3)
      .getRawMany<RawPerformanceResult>();

    if (!aggregatedVotes.length) {
      return [];
    }

    // BƯỚC 2: Lấy danh sách ID
    const performanceIds = aggregatedVotes.map((v) => v.performanceId);

    // BƯỚC 3: Query lấy thông tin chi tiết
    const performances = await this.performanceRepository.find({
      where: {
        id: In(performanceIds),
      },
      relations: ['userPerformances', 'userPerformances.user'],
    });

    const perfMap = new Map<number, PerformanceEntity>();
    performances.forEach((p) => perfMap.set(p.id, p));

    // BƯỚC 4: Merge kết quả
    return aggregatedVotes
      .map((voteItem) => {
        const perfId = voteItem.performanceId;
        const perfEntity = perfMap.get(perfId);

        if (!perfEntity) return null;

        const perfDetailDto = new PerformanceResponseDto(perfEntity);

        return {
          performanceId: perfId,
          totalVotes: voteItem.totalVotes,
          performanceName: perfEntity.name,
          performanceResponseDto: perfDetailDto,
        };
      })
      .filter((item) => item !== null) as PerformanceResultDto[];
  }

  async getMyPerformanceVotes(voterId: number): Promise<Vote[]> {
    return this.voteRepository
      .find({
        where: {
          voterId,
        },
        relations: ['performance'],
        order: { createdAt: 'DESC' },
      })
      .then((votes) => votes.filter((v) => v.performanceId !== null));
  }
}
