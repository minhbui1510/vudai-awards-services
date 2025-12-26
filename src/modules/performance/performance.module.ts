import { Module } from '@nestjs/common';
import { PerformanceService } from './performance.service';
import { PerformanceController } from './performance.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PerformanceEntity } from '../../entities/performance.entity';
import { User } from '../../entities/user.entity';
import { UserPerformance } from '../../entities/user-performance.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([PerformanceEntity, User, UserPerformance]),
  ],
  providers: [PerformanceService],
  controllers: [PerformanceController],
})
export class PerformanceModule {}
