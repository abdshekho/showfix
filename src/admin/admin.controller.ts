import { Controller, Get, Put, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { UserType } from '../schemas/user.schema';
import { CreateGasStationDto } from '../dto/admin.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard/stats')
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('orders')
  getAllOrders() {
    return this.adminService.getAllOrders();
  }

  @Get('users')
  getAllUsers(@Query('type') userType?: UserType) {
    return this.adminService.getAllUsers(userType);
  }

  @Put('users/:id/suspend')
  suspendUser(@Param('id') userId: string) {
    return this.adminService.suspendUser(userId);
  }

  @Put('users/:id/activate')
  activateUser(@Param('id') userId: string) {
    return this.adminService.activateUser(userId);
  }

  @Put('technicians/:id/verify')
  verifyTechnician(@Param('id') userId: string) {
    return this.adminService.verifyTechnician(userId);
  }

  @Get('reports/transactions')
  getTransactionReports() {
    return this.adminService.getTransactionReports();
  }

  @Post('gas-stations')
  createGasStation(@Body() createDto: CreateGasStationDto) {
    return this.adminService.createGasStation(createDto);
  }

  @Get('reports/orders-by-status')
  getOrdersByStatus() {
    return this.adminService.getOrdersByStatus();
  }
}