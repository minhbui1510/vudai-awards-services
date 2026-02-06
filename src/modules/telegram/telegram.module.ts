import { Module } from '@nestjs/common';
import { TelegramController } from './telegram.controller';
import { TelegramService } from './telegram.service';
import { TelegrafModule } from 'nestjs-telegraf';
@Module({
  imports: [
    TelegrafModule.forRoot({
      token:
        process.env.TELEGRAM_BOT_TOKEN ||
        '8263141549:AAHEYE5yog73JuPU7v7EjybVkGtYamgStGQ',
      launchOptions: false,
    }),
  ],
  controllers: [TelegramController],
  providers: [TelegramService],
})
export class TelegramModule { }
