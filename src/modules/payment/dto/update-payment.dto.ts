import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePaymentDto {
    @ApiProperty({ example: 1, description: 'User ID' })
    @IsNumber()
    @IsNotEmpty()
    userId: number;

    @ApiProperty({ example: '2024-02', description: 'Month in YYYY-MM format' })
    @IsString()
    @IsNotEmpty()
    month: string;

    @ApiProperty({ example: true, description: 'Payment status' })
    @IsBoolean()
    @IsNotEmpty()
    isPaid: boolean;

    @ApiProperty({ example: 'Chuyển khoản Vietcombank', description: 'Note' })
    @IsString()
    @IsOptional()
    note?: string;
}
