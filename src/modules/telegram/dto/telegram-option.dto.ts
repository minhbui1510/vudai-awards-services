import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class TelegramOptionDto {
  @ApiProperty({
    description: 'Nhãn hiển thị trên nút',
    example: '📊 Xem báo cáo',
  })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty({
    description: 'Giá trị callback gửi về bot',
    example: 'REPORT_TODAY',
  })
  @IsString()
  @IsNotEmpty()
  value: string;
}
