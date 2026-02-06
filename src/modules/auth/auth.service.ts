import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
    ) { }

    async checkRegistration(userId: number) {
        const user = await this.userService.findWithPassword(userId);
        return {
            userId: user.id,
            isRegistered: !!(user.password && user.password.trim() !== ''),
        };
    }

    async login(loginDto: LoginDto) {
        // Phải dùng findWithPassword vì trường password đã bị ẩn (select: false)
        const user = await this.userService.findWithPassword(loginDto.userId);

        if (!user.password) {
            throw new UnauthorizedException('Tài khoản chưa được thiết lập mã PIN');
        }

        const isMatch = await bcrypt.compare(loginDto.pin, user.password);
        if (!isMatch) {
            throw new UnauthorizedException('Mật khẩu không chính xác');
        }

        const payload = { sub: user.id, name: user.name, role: user.role };

        // Xóa password khỏi đối tượng trước khi trả về
        delete user.password;

        return {
            message: 'Đăng nhập thành công',
            user,
            access_token: await this.jwtService.signAsync(payload),
        };
    }

    async register(userId: number, pin: string) {
        const user = await this.userService.findWithPassword(userId);

        // If already has a pin, don't allow re-register via this flow
        if (user.password && user.password.trim() !== '') {
            throw new ConflictException('Tài khoản đã được thiết lập mật khẩu');
        }

        const saltOrRounds = 10;
        const hashedPassword = await bcrypt.hash(pin, saltOrRounds);

        const updatedUser = await this.userService.update(userId, {
            password: hashedPassword
        });

        delete updatedUser.password;

        const payload = { sub: updatedUser.id, name: updatedUser.name, role: updatedUser.role };

        return {
            message: 'Thiết lập mật khẩu thành công',
            user: updatedUser,
            access_token: await this.jwtService.signAsync(payload),
        };
    }
}
