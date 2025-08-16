import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument, TransactionType } from '../schemas/transaction.schema';
import { User, UserDocument, UserType } from '../schemas/user.schema';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async rechargeBalance(technicianId: string, gasStationId: string, amount: number) {
    const technician = await this.userModel.findById(technicianId);
    const gasStation = await this.userModel.findById(gasStationId);

    if (!technician || !gasStation) {
      throw new NotFoundException('User not found');
    }

    if (gasStation.userType !== UserType.GAS_STATION) {
      throw new BadRequestException('Invalid gas station');
    }

    if (gasStation.balance < amount) {
      throw new BadRequestException('Insufficient gas station balance');
    }

    // Update balances
    const newTechnicianBalance = technician.balance + amount;
    const newGasStationBalance = gasStation.balance - amount;

    await this.userModel.findByIdAndUpdate(technicianId, { balance: newTechnicianBalance });
    await this.userModel.findByIdAndUpdate(gasStationId, { balance: newGasStationBalance });

    // Create transactions
    await this.transactionModel.create({
      userId: new Types.ObjectId(technicianId),
      gasStationId: new Types.ObjectId(gasStationId),
      amount,
      type: TransactionType.RECHARGE,
      description: 'Balance recharge',
      balanceBefore: technician.balance,
      balanceAfter: newTechnicianBalance,
    });

    await this.transactionModel.create({
      userId: new Types.ObjectId(gasStationId),
      amount: -amount,
      type: TransactionType.DEDUCTION,
      description: 'Technician recharge service',
      balanceBefore: gasStation.balance,
      balanceAfter: newGasStationBalance,
    });

    return { message: 'Balance recharged successfully' };
  }

  async rechargeByPhone(phone: string, gasStationId: string, amount: number) {
    const technician = await this.userModel.findOne({ phone, userType: UserType.TECHNICIAN });
    
    if (!technician) {
      throw new NotFoundException('Technician not found');
    }

    return this.rechargeBalance(technician._id.toString(), gasStationId, amount);
  }

  async getTransactionHistory(userId: string) {
    return this.transactionModel.find({ userId: new Types.ObjectId(userId) })
      .populate('gasStationId orderId')
      .sort({ createdAt: -1 });
  }
}