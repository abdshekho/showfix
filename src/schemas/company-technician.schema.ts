import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CompanyTechnicianDocument = CompanyTechnician & Document;

export enum TechnicianStatus {
  AVAILABLE = 'available',
  BUSY = 'busy',
}

@Schema({ timestamps: true })
export class CompanyTechnician {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ type: String, enum: TechnicianStatus, default: TechnicianStatus.AVAILABLE })
  status: TechnicianStatus;

  @Prop({ type: Types.ObjectId, ref: 'Order' })
  currentOrderId?: Types.ObjectId;
}

export const CompanyTechnicianSchema = SchemaFactory.createForClass(CompanyTechnician);