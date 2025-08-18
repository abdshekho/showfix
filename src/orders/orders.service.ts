import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from '../schemas/order.schema';
import { User, UserDocument, UserType } from '../schemas/user.schema';
import { Transaction, TransactionDocument, TransactionType } from '../schemas/transaction.schema';
import { CreateOrderDto, UpdateOrderStatusDto, RateOrderDto } from '../dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
  ) {}

  async createOrder(customerId: string, createOrderDto: CreateOrderDto) {
    const order = await this.orderModel.create({
      ...createOrderDto,
      customerId: new Types.ObjectId(customerId),
    });

    if (createOrderDto.isAutoAssigned) {
      await this.autoAssignOrder(order._id.toString());
    }

    return order;
  }

  async autoAssignOrder(orderId: string) {
    const order = await this.orderModel.findById(orderId);
    if (!order) throw new NotFoundException('Order not found');

    const technicians = await this.userModel.find({
      userType: UserType.TECHNICIAN,
      services: order.service,
      balance: { $gt: -50000 },
      isActive: true,
    }).sort({ customerRating: -1 });

    for (const technician of technicians) {
      const activeOrders = await this.orderModel.countDocuments({
        technicianId: technician._id,
        status: { $in: [OrderStatus.ASSIGNED, OrderStatus.ON_THE_WAY, OrderStatus.ARRIVED, OrderStatus.IN_PROGRESS] }
      });

      if (activeOrders === 0) {
        await this.assignOrder(orderId, technician._id.toString());
        break;
      }
    }
  }

  async assignOrder(orderId: string, technicianId: string) {
    const technician = await this.userModel.findById(technicianId);
    if (!technician) throw new NotFoundException('Technician not found');

    if (technician.balance <= 0 && Math.abs(technician.balance) >= technician.debtLimit) {
      throw new BadRequestException('Technician has insufficient balance');
    }

    await this.orderModel.findByIdAndUpdate(orderId, {
      technicianId: new Types.ObjectId(technicianId),
      status: OrderStatus.ASSIGNED,
    });

    // Deduct balance
    const newBalance = technician.balance - 10000;
    await this.userModel.findByIdAndUpdate(technicianId, { balance: newBalance });

    await this.transactionModel.create({
      userId: new Types.ObjectId(technicianId),
      orderId: new Types.ObjectId(orderId),
      amount: -10000,
      type: TransactionType.DEDUCTION,
      description: 'Order assignment fee',
      balanceBefore: technician.balance,
      balanceAfter: newBalance,
    });

    return { message: 'Order assigned successfully' };
  }

  async updateOrderStatus(orderId: string, technicianId: string, updateDto: UpdateOrderStatusDto) {
    const order = await this.orderModel.findOne({
      _id: orderId,
      technicianId: new Types.ObjectId(technicianId),
    });

    if (!order) throw new NotFoundException('Order not found');

    await this.orderModel.findByIdAndUpdate(orderId, updateDto);

    if (updateDto.status === OrderStatus.CANCELLED_BY_WORKER) {
      // Refund technician
      const technician = await this.userModel.findById(technicianId);
      const newBalance = technician.balance + 10000;
      
      await this.userModel.findByIdAndUpdate(technicianId, { balance: newBalance });
      
      await this.transactionModel.create({
        userId: new Types.ObjectId(technicianId),
        orderId: new Types.ObjectId(orderId),
        amount: 10000,
        type: TransactionType.REFUND,
        description: 'Order cancellation refund',
        balanceBefore: technician.balance,
        balanceAfter: newBalance,
      });
    }

    return { message: 'Order status updated' };
  }

  async rateOrder(orderId: string, customerId: string, rateDto: RateOrderDto) {
    const order = await this.orderModel.findOne({
      _id: orderId,
      customerId: new Types.ObjectId(customerId),
      status: OrderStatus.PENDING_COMPLETION,
    });

    if (!order) throw new NotFoundException('Order not found or not ready for rating');

    await this.orderModel.findByIdAndUpdate(orderId, {
      rating: rateDto.rating,
      status: OrderStatus.COMPLETED,
    });

    // Update technician stats
    const technician = await this.userModel.findById(order.technicianId);
    const newRating = ((technician.customerRating * technician.totalOrders) + rateDto.rating) / (technician.totalOrders + 1);
    
    await this.userModel.findByIdAndUpdate(order.technicianId, {
      customerRating: newRating,
      totalOrders: technician.totalOrders + 1,
      successfulOrders: technician.successfulOrders + 1,
    });

    // 5-star bonus
    if (rateDto.rating === 5) {
      const bonusAmount = 5000;
      const newBalance = technician.balance + bonusAmount;
      
      await this.userModel.findByIdAndUpdate(order.technicianId, { balance: newBalance });
      
      await this.transactionModel.create({
        userId: order.technicianId,
        orderId: new Types.ObjectId(orderId),
        amount: bonusAmount,
        type: TransactionType.BONUS,
        description: '5-star rating bonus',
        balanceBefore: technician.balance,
        balanceAfter: newBalance,
      });
    }

    return { message: 'Order rated successfully' };
  }

  async assignOrderByCustomer(orderId: string, technicianId: string, customerId: string) {
    const order = await this.orderModel.findOne({
      _id: orderId,
      customerId: new Types.ObjectId(customerId),
      status: OrderStatus.NEW
    });

    if (!order) {
      throw new NotFoundException('Order not found or already assigned');
    }

    return this.assignOrder(orderId, technicianId);
  }

  async getOrders(userId: string, userType: string) {
    const filter = userType === UserType.CUSTOMER 
      ? { customerId: new Types.ObjectId(userId) }
      : { technicianId: new Types.ObjectId(userId) };

    return this.orderModel.find(filter).populate('customerId technicianId').sort({ createdAt: -1 });
  }
}