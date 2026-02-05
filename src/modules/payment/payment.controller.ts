import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@ApiTags('Payments')
@Controller('payments')
export class PaymentController {
    constructor(private readonly paymentService: PaymentService) { }

    @Get('status')
    @ApiOperation({ summary: 'Get payment status for all users by month' })
    getStatus(@Query('month') month: string) {
        // Default to current month if not provided
        const targetMonth = month || new Date().toISOString().slice(0, 7);
        return this.paymentService.getStatusByMonth(targetMonth);
    }

    @Post('update')
    @ApiOperation({ summary: 'Update payment status for a user' })
    updatePayment(@Body() updateDto: UpdatePaymentDto) {
        return this.paymentService.updatePayment(updateDto);
    }
}
