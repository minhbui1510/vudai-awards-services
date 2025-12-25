import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TelegramService } from './telegram.service';
import { SendTelegramMessageDto } from './dto/send-telegram-message.dto';
import { SendTelegramWithOptionsDto } from './dto/send-telegram-with-options.dto';

@ApiTags('Telegram')
@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @Post('send')
  @ApiOperation({ summary: 'Gửi tin nhắn Telegram' })
  sendMessage(@Body() dto: SendTelegramMessageDto) {
    return this.telegramService.sendMessage(dto.chatId, dto.message);
  }

  @Post('send-with-options')
  @ApiOperation({ summary: 'Gửi tin nhắn Telegram kèm lựa chọn' })
  sendWithOptions(@Body() dto: SendTelegramWithOptionsDto) {
    return this.telegramService.sendMessageWithOptions(
      dto.chatId,
      dto.message,
      dto.options,
    );
  }
  @Post('send-with-options-v2')
  @ApiOperation({ summary: 'Gửi tin nhắn Telegram kèm lựa chọn' })
  sendWithOptionsV2(@Body() dto: SendTelegramWithOptionsDto) {
    return this.telegramService.sendMessageWithOptions(
      dto.chatId,
      dto.message,
      dto.options,
    );
  }
}
