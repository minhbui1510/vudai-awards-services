import { Injectable, Logger } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf, Context, Markup } from 'telegraf';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(
    @InjectBot() private readonly bot: Telegraf<Context>,
  ) {
    this.registerHandlers();
  }

  /**
   * =========================
   * Register bot listeners
   * =========================
   */
  private registerHandlers() {
    // Khi user nhắn tin
    this.bot.on('text', async (ctx) => {
      const message = ctx.message.text;
      const chatId = ctx.chat?.id;

      this.logger.log(`Incoming message: ${message} | chatId=${chatId}`);

      await ctx.reply(
        'Bạn muốn làm gì?',
        Markup.inlineKeyboard([
          Markup.button.callback('📊 Báo cáo hôm nay', 'REPORT_TODAY'),
          Markup.button.callback('⚙️ Trạng thái hệ thống', 'SYSTEM_STATUS'),
        ]),
      );
    });

    // Khi user bấm nút option
    this.bot.action(/REPORT_TODAY|SYSTEM_STATUS/, async (ctx) => {
      if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) {
        return;
      }
      const action = ctx.callbackQuery.data;

      this.logger.log(`User selected action: ${action}`);

      if (action === 'REPORT_TODAY') {
        await ctx.reply('📊 Báo cáo hôm nay đang được xử lý...');
      }

      if (action === 'SYSTEM_STATUS') {
        await ctx.reply('⚙️ Hệ thống đang hoạt động bình thường.');
      }

      await ctx.answerCbQuery(); // tránh loading vô hạn
    });
  }

  /**
   * =========================
   * Public APIs cho hệ thống
   * =========================
   */
  async sendMessage(chatId: string | number, text: string) {
    this.logger.log(`Send message to ${chatId}`);
    return this.bot.telegram.sendMessage(chatId, text);
  }

  async sendMessageWithOptions(
    chatId: string | number,
    text: string,
    options: { label: string; value: string }[],
  ) {
    return this.bot.telegram.sendMessage(
      chatId,
      text,
      Markup.inlineKeyboard(
        options.map((o) =>
          Markup.button.callback(o.label, o.value),
        ),
      ),
    );
  }
}
