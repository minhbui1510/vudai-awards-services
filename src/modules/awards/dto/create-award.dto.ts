import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsInt, Min } from 'class-validator';

export class CreateAwardDto {
  @ApiProperty({
    description: 'Tên giải thưởng',
    example: 'Nhân viên xuất sắc năm',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Mô tả chi tiết giải thưởng',
    example: 'Dành cho nhân viên có thành tích tốt nhất...',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Số lượng phiếu tối đa được bầu cho giải này',
    example: 3,
    default: 3,
    required: false,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  maxVotes?: number;
}
