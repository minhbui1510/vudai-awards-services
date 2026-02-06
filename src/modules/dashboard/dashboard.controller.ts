import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Lấy thống kê dashboard (User, Payment)' })
  @ApiResponse({
    status: 200,
    description:
      'Trả về số lượng user, số người đóng quỹ tháng hiện tại, tổng quỹ.',
  })
  getStats() {
    return this.dashboardService.getStats();
  }

  @Get('activities')
  @ApiOperation({ summary: 'Lấy danh sách hoạt động gần đây' })
  @ApiResponse({
    status: 200,
    description:
      'Trả về list hoạt động (User mới, Payment mới), sort theo thời gian.',
  })
  getActivities() {
    return this.dashboardService.getActivities();
  }

  @Get('my-payment-status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lấy trạng thái nộp quỹ của bản thân' })
  @ApiResponse({
    status: 200,
    description: 'Trả về tháng gần nhất đã đóng và trạng thái tháng hiện tại.',
  })
  getMyPaymentStatus(@Req() req: { user: { userId: number } }) {
    return this.dashboardService.getUserPaymentStatus(req.user.userId);
  }
}
