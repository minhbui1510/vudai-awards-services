import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    description: 'Tên hiển thị của người dùng',
    example: 'Nguyễn Văn A',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Số bí mật (định danh riêng)',
    example: '0123456789',
  })
  @IsString()
  @IsNotEmpty()
  secretNumber: string;

  @ApiProperty({
    description: 'Link ảnh đại diện',
    example: 'https://example.com/avatar.jpg',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  avatarUrl?: string;
}
