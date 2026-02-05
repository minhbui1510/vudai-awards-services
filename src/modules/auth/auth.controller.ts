import { Body, Controller, Post, HttpCode, HttpStatus, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Get('check-register/:userId')
    @ApiOperation({ summary: 'Kiểm tra xem User đã đăng ký PIN chưa' })
    async checkRegistration(@Param('userId', ParseIntPipe) userId: number) {
        return this.authService.checkRegistration(userId);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Đăng nhập bằng User ID và PIN' })
    @ApiResponse({ status: 200, description: 'Đăng nhập thành công' })
    @ApiResponse({ status: 401, description: 'Mật khẩu sai hoặc không tìm thấy user' })
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Thiết lập mật khẩu lần đầu' })
    @ApiResponse({ status: 201, description: 'Thiết lập thành công' })
    @ApiResponse({ status: 409, description: 'Tài khoản đã có mật khẩu' })
    async register(@Body() loginDto: LoginDto) {
        return this.authService.register(loginDto.userId, loginDto.pin);
    }
}
