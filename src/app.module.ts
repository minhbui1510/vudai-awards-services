import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TelegramModule } from './modules/telegram/telegram.module';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './modules/user/user.module';
import { AwardsModule } from './modules/awards/awards.module';
import { VoteModule } from './modules/vote/vote.module';
import { PerformanceModule } from './modules/performance/performance.module';
import { PaymentModule } from './modules/payment/payment.module';
import { AuthModule } from './modules/auth/auth.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { TictactoeModule } from './modules/tictactoe/tictactoe.module';
import { HoroscopeModule } from './modules/horoscope/horoscope.module';
import { BattleArenaModule } from './modules/battle-arena/battle-arena.module';


import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    TelegramModule,
    DatabaseModule,
    UserModule,
    AwardsModule,
    VoteModule,
    PerformanceModule,
    PaymentModule,
    AuthModule,
    DashboardModule,
    TictactoeModule,
    HoroscopeModule,
    BattleArenaModule,

    ScheduleModule.forRoot(),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
