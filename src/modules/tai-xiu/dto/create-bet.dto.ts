
import { IsEnum, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BetType } from '../entities/bet.entity';

export class CreateBetDto {
    @ApiProperty({ enum: BetType, description: 'Loại cược: Tài hoặc Xỉu' })
    @IsEnum(BetType)
    betType: BetType;

    @ApiProperty({ description: 'Số tiền cược', minimum: 1000 })
    @IsNumber()
    @Min(1000)
    amount: number;
}
