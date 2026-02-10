
import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { TaiXiuService } from './tai-xiu.service';
import { CreateBetDto } from './dto/create-bet.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Tai Xiu')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
@Controller('tai-xiu')
export class TaiXiuController {
    constructor(private readonly taiXiuService: TaiXiuService) { }

    @Post('bet')
    @ApiOperation({ summary: 'Đặt cược' })
    async placeBet(@Body() createBetDto: CreateBetDto, @Req() req: any) {
        const userId = req.user.userId;
        return this.taiXiuService.placeBet(userId, createBetDto);
    }

    @Get('history')
    @ApiOperation({ summary: 'Lịch sử phiên' })
    async getHistory() {
        return this.taiXiuService.getHistory();
    }

    @Get('status')
    @ApiOperation({ summary: 'Trạng thái hiện tại' })
    async getStatus() {
        return this.taiXiuService.getGameStatus();
    }
}
