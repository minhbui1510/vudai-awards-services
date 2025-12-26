// src/modules/performance/dto/create-performance.dto.ts
import { IsString, IsOptional, IsArray, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class CreatePerformanceDto {
  @ApiProperty({
    description: 'Tên tiết mục',
    example: 'Hát đơn ca - Mùa xuân đầu tiên',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Mô tả chi tiết về tiết mục',
    example: 'Tiết mục mở màn của team Marketing',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Danh sách ID của các User tham gia tiết mục',
    example: [1, 5, 8],
    type: [Number],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  userIds: number[];
}

export class UpdatePerformanceDto extends PartialType(CreatePerformanceDto) {}
