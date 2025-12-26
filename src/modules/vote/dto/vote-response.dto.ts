import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { PerformanceResponseDto } from 'src/modules/performance/dto/performance-response.dto';

// 1. Kết quả bầu chọn cho ỨNG VIÊN (User)
// (Dùng class này cho API /votes/results/candidate)
export class CandidateResultDto {
  @ApiProperty({ example: 1, description: 'ID của ứng viên' })
  @Expose()
  candidateId: number;

  @ApiProperty({ example: '15', description: 'Tổng số phiếu bầu' })
  @Expose()
  totalVotes: number;

  @ApiProperty({ example: 'Nguyễn Văn A', description: 'Tên ứng viên' })
  @Expose()
  candidateName: string;

  @ApiProperty({ example: 'https://avatar.url', description: 'Ảnh đại diện' })
  @Expose()
  candidateAvatar: string;

  @ApiProperty({ example: 1, description: 'Thứ hạng của ứng viên' })
  @Expose()
  rank: number;
}

// 2. Kết quả bầu chọn cho TIẾT MỤC (Performance)
// (Dùng class này cho API /votes/results/performance)
export class PerformanceResultDto {
  @ApiProperty({ example: 5, description: 'ID của tiết mục' })
  @Expose()
  performanceId: number;

  @ApiProperty({ example: '20', description: 'Tổng số phiếu bầu' })
  @Expose()
  totalVotes: string;

  @ApiProperty({
    example: 'Hát đơn ca - Mùa xuân',
    description: 'Tên tiết mục',
  })
  @Expose()
  performanceName: string;

  // Có thể thêm mô tả nếu cần thiết
  @ApiProperty({ example: 'Tiết mục mở màn', description: 'Mô tả ngắn' })
  @Expose()
  performanceResponseDto: PerformanceResponseDto;
}

export interface RawCandidateResult {
  candidateId: number;
  totalVotes: string; // Postgres COUNT trả về string
  lastVoteTime: Date;
  candidateName: string;
  candidateAvatar: string;
}

export interface RawPerformanceResult {
  performanceId: number;
  totalVotes: string; // Postgres COUNT trả về string
  lastVoteTime: Date;
}
