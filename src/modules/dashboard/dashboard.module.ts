import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { User } from '../../entities/user.entity';
import { Payment } from '../../entities/payment.entity';

@Module({
    imports: [TypeOrmModule.forFeature([User, Payment])],
    controllers: [DashboardController],
    providers: [DashboardService],
})
export class DashboardModule { }
