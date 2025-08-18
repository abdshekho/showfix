import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CompanyTechnician, CompanyTechnicianDocument, TechnicianStatus } from '../schemas/company-technician.schema';
import { User, UserDocument, UserType } from '../schemas/user.schema';
import { Order, OrderDocument } from '../schemas/order.schema';
import { CreateCompanyTechnicianDto, UpdateTechnicianStatusDto } from '../dto/auth.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectModel(CompanyTechnician.name) private companyTechnicianModel: Model<CompanyTechnicianDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async createTechnician(companyId: string, createDto: CreateCompanyTechnicianDto) {
    const company = await this.userModel.findOne({ 
      _id: companyId, 
      userType: UserType.COMPANY 
    });
    
    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const technician = await this.companyTechnicianModel.create({
      companyId: new Types.ObjectId(companyId),
      ...createDto,
    });

    return technician;
  }

  async getCompanyTechnicians(companyId: string) {
    return this.companyTechnicianModel.find({ 
      companyId: new Types.ObjectId(companyId) 
    }).populate('currentOrderId');
  }

  async updateTechnicianStatus(companyId: string, technicianId: string, updateDto: UpdateTechnicianStatusDto) {
    const technician = await this.companyTechnicianModel.findOne({
      _id: technicianId,
      companyId: new Types.ObjectId(companyId),
    });

    if (!technician) {
      throw new NotFoundException('Technician not found');
    }

    const updateData: any = { status: updateDto.status };
    
    if (updateDto.status === TechnicianStatus.BUSY && updateDto.currentOrderId) {
      updateData.currentOrderId = new Types.ObjectId(updateDto.currentOrderId);
    } else if (updateDto.status === TechnicianStatus.AVAILABLE) {
      updateData.currentOrderId = null;
    }

    return this.companyTechnicianModel.findByIdAndUpdate(
      technicianId,
      updateData,
      { new: true }
    );
  }

  async assignOrderToTechnician(companyId: string, orderId: string, technicianId: string) {
    const technician = await this.companyTechnicianModel.findOne({
      _id: technicianId,
      companyId: new Types.ObjectId(companyId),
      status: TechnicianStatus.AVAILABLE,
    });

    if (!technician) {
      throw new BadRequestException('Technician not available');
    }

    await this.companyTechnicianModel.findByIdAndUpdate(technicianId, {
      status: TechnicianStatus.BUSY,
      currentOrderId: new Types.ObjectId(orderId),
    });

    return { message: 'Order assigned to technician' };
  }

  async getAvailableTechnicians(companyId: string) {
    return this.companyTechnicianModel.find({
      companyId: new Types.ObjectId(companyId),
      status: TechnicianStatus.AVAILABLE,
    });
  }

  async deleteTechnician(companyId: string, technicianId: string) {
    const technician = await this.companyTechnicianModel.findOne({
      _id: technicianId,
      companyId: new Types.ObjectId(companyId),
    });

    if (!technician) {
      throw new NotFoundException('Technician not found');
    }

    if (technician.status === TechnicianStatus.BUSY) {
      throw new BadRequestException('Cannot delete technician while busy');
    }

    await this.companyTechnicianModel.findByIdAndDelete(technicianId);
    return { message: 'Technician deleted successfully' };
  }
}