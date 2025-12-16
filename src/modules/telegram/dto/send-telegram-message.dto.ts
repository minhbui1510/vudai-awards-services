import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class SendTelegramMessageDto {
  @ApiProperty({
    description: 'Chat ID hoặc Group ID của Telegram',
    example: '-1001234567890',
  })
  @IsNotEmpty()
  chatId: string | number;

  @ApiProperty({
    description: 'Nội dung tin nhắn gửi tới Telegram',
    example: '🚨 Hệ thống có đơn hàng mới',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}
