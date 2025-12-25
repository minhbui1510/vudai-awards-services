import { Module } from '@nestjs/common';
import { AwardsController } from './awards.controller';
import { AwardsService } from './awards.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Award } from '../../entities/award.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Award]), // <--- Đăng ký Repository tại đây
  ],
  controllers: [AwardsController],
  providers: [AwardsService],
})
export class AwardsModule {}
