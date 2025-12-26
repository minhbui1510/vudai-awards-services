import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsArray, ArrayMinSize } from 'class-validator';

export class CreateCandidateVoteDto {
  @ApiProperty({ description: 'ID của giải thưởng', example: 1 })
  @IsInt()
  @IsNotEmpty()
  awardId: number;

  @ApiProperty({ description: 'ID của người đi bầu (Voter)', example: 10 })
  @IsInt()
  @IsNotEmpty()
  voterId: number;

  @ApiProperty({
    description: 'Danh sách ID các ứng viên được chọn',
    example: [20, 21, 22],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1) // Bầu ít nhất 1 người (nếu cho phép gửi rỗng để hủy hết thì bỏ dòng này)
  candidateIds: number[];
}
export class CreatePerformanceVoteDto {

  @ApiProperty({ description: 'ID của người đi bầu (Voter)', example: 10 })
  @IsInt()
  @IsNotEmpty()
  voterId: number;

  @ApiProperty({
    description: 'Danh sách ID các ứng viên được chọn',
    example: [20, 21, 22],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1) // Bầu ít nhất 1 người (nếu cho phép gửi rỗng để hủy hết thì bỏ dòng này)
  performanceIds: number[];
}
