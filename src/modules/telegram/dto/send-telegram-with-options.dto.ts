import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TelegramOptionDto } from './telegram-option.dto';

export class SendTelegramWithOptionsDto {
  @ApiProperty({
    description: 'Chat ID hoặc Group ID của Telegram',
    example: '-1001234567890',
  })
  @IsNotEmpty()
  chatId: string | number;

  @ApiProperty({
    description: 'Nội dung tin nhắn',
    example: 'Bạn muốn thực hiện thao tác nào?',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({
    description: 'Danh sách nút lựa chọn',
    type: [TelegramOptionDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TelegramOptionDto)
  options: TelegramOptionDto[];
}
