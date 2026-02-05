import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('stats')
    @ApiOperation({ summary: 'Lấy thống kê dashboard (User, Payment)' })
    @ApiResponse({ status: 200, description: 'Trả về số lượng user, số người đóng quỹ tháng hiện tại, tổng quỹ.' })
    getStats() {
        return this.dashboardService.getStats();
    }

    @Get('activities')
    @ApiOperation({ summary: 'Lấy danh sách hoạt động gần đây' })
    @ApiResponse({ status: 200, description: 'Trả về list hoạt động (User mới, Payment mới), sort theo thời gian.' })
    getActivities() {
        return this.dashboardService.getActivities();
    }
}
