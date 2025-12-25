import { ApiProperty } from '@nestjs/swagger';
import { Expose } from "class-transformer";

export class AwardResultDto {
  @ApiProperty({ example: 1, description: 'ID của ứng viên' })
  @Expose()
  candidateId: number;

  @ApiProperty({ example: '10', description: 'Tổng số phiếu bầu' })
  @Expose()
  totalVotes: string;

  @ApiProperty({ example: 'Nguyễn Văn A', description: 'Tên ứng viên' })
  @Expose()
  candidateName: string;

  @ApiProperty({ example: 'https://avatar.url', description: 'Ảnh đại diện' })
  @Expose()
  candidateAvatar: string;
}
