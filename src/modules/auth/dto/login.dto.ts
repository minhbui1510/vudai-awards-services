import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Length } from 'class-validator';

export class LoginDto {
    @ApiProperty({ example: 1, description: 'ID của người dùng' })
    @IsNumber()
    @IsNotEmpty()
    userId: number;

    @ApiProperty({ example: '123456', description: 'Mật khẩu 6 số' })
    @IsString()
    @Length(6, 6)
    @IsNotEmpty()
    pin: string;
}
