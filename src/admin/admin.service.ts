import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserType } from '../schemas/user.schema';
import { Order, OrderDocument, OrderStatus } from '../schemas/order.schema';
import { Transaction, TransactionDocument } from '../schemas/transaction.schema';
import { CreateGasStationDto } from '../dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
  ) {}

  async getDashboardStats() {
    const totalCustomers = await this.userModel.countDocuments({ userType: UserType.CUSTOMER });
    const totalTechnicians = await this.userModel.countDocuments({ userType: UserType.TECHNICIAN });
    const totalOrders = await this.orderModel.countDocuments();
    const completedOrders = await this.orderModel.countDocuments({ status: OrderStatus.COMPLETED });
    const activeOrders = await this.orderModel.countDocuments({ 
      status: { $in: [OrderStatus.ASSIGNED, OrderStatus.ON_THE_WAY, OrderStatus.ARRIVED, OrderStatus.IN_PROGRESS] }
    });

    return {
      totalCustomers,
      totalTechnicians,
      totalOrders,
      completedOrders,
      activeOrders,
      completionRate: totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0,
    };
  }

  async getAllOrders() {
    return this.orderModel.find()
      .populate('customerId technicianId')
      .sort({ createdAt: -1 });
  }

  async getAllUsers(userType?: UserType) {
    const filter = userType ? { userType } : {};
    return this.userModel.find(filter).select('-password').sort({ createdAt: -1 });
  }

  async suspendUser(userId: string) {
    return this.userModel.findByIdAndUpdate(userId, { isActive: false }, { new: true });
  }

  async activateUser(userId: string) {
    return this.userModel.findByIdAndUpdate(userId, { isActive: true }, { new: true });
  }

  async verifyTechnician(userId: string) {
    return this.userModel.findByIdAndUpdate(userId, { isVerified: true }, { new: true });
  }

  async getTransactionReports() {
    const totalRevenue = await this.transactionModel.aggregate([
      { $match: { type: 'deduction' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const gasStationActivity = await this.transactionModel.aggregate([
      { $match: { gasStationId: { $exists: true } } },
      { $group: { _id: '$gasStationId', totalRecharges: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'gasStation' } }
    ]);

    return {
      totalRevenue: Math.abs(totalRevenue[0]?.total || 0),
      gasStationActivity,
    };
  }

  async createGasStation(createDto: CreateGasStationDto) {
    const user = await this.userModel.create({
      phone: createDto.phone,
      companyName: createDto.stationName,
      firstName: createDto.ownerName,
      residenceArea: createDto.address,
      location: createDto.location,
      userType: UserType.GAS_STATION,
      balance: createDto.initialBalance || 100000,
      qrCode: `gas_${Date.now()}`,
      isActive: true,
      isVerified: true,
    });

    return { user };
  }

  async getOrdersByStatus() {
    return this.orderModel.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
  }
}