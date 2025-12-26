import { Module } from '@nestjs/common';
import { VoteService } from './vote.service';
import { VoteController } from './vote.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vote } from '../../entities/vote.entity';
import { Award } from '../../entities/award.entity';
import { PerformanceEntity } from '../../entities/performance.entity';

@Module({
  imports: [
    // Đăng ký Vote Repository và Award Repository cho module này
    TypeOrmModule.forFeature([Vote, Award, PerformanceEntity]),
  ],
  providers: [VoteService],
  controllers: [VoteController],
})
export class VoteModule {}
