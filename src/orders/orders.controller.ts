import { Controller, Post, Get, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto, RateOrderDto } from '../dto/order.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  createOrder(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.createOrder(req.user.userId, createOrderDto);
  }

  @Put(':id/assign/:technicianId')
  assignOrder(@Param('id') orderId: string, @Param('technicianId') technicianId: string) {
    return this.ordersService.assignOrder(orderId, technicianId);
  }

  @Put(':id/status')
  updateOrderStatus(@Param('id') orderId: string, @Request() req, @Body() updateDto: UpdateOrderStatusDto) {
    return this.ordersService.updateOrderStatus(orderId, req.user.userId, updateDto);
  }

  @Put(':id/assign-technician/:technicianId')
  assignTechnicianByCustomer(
    @Param('id') orderId: string,
    @Param('technicianId') technicianId: string,
    @Request() req
  ) {
    return this.ordersService.assignOrderByCustomer(orderId, technicianId, req.user.userId);
  }

  @Put(':id/rate')
  rateOrder(@Param('id') orderId: string, @Request() req, @Body() rateDto: RateOrderDto) {
    return this.ordersService.rateOrder(orderId, req.user.userId, rateDto);
  }

  @Get()
  getOrders(@Request() req) {
    return this.ordersService.getOrders(req.user.userId, req.user.userType);
  }
}