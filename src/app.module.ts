import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TelegramModule } from './modules/telegram/telegram.module';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './modules/user/user.module';
import { AwardsModule } from './modules/awards/awards.module';
import { VoteModule } from './modules/vote/vote.module';
import { PerformanceModule } from './modules/performance/performance.module';

@Module({
  imports: [
    TelegramModule,
    DatabaseModule,
    UserModule,
    AwardsModule,
    VoteModule,
    PerformanceModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
