import { Controller, Post, Get, Body, UseGuards, Request, Param } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Post('recharge/:technicianId')
  rechargeBalance(
    @Param('technicianId') technicianId: string,
    @Request() req,
    @Body('amount') amount: number
  ) {
    return this.transactionsService.rechargeBalance(technicianId, req.user.userId, amount);
  }

  @Post('recharge-by-phone')
  rechargeByPhone(
    @Body('phone') phone: string,
    @Body('amount') amount: number,
    @Request() req
  ) {
    return this.transactionsService.rechargeByPhone(phone, req.user.userId, amount);
  }

  @Get('history')
  getTransactionHistory(@Request() req) {
    return this.transactionsService.getTransactionHistory(req.user.userId);
  }
}