import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

export enum OrderStatus {
  NEW = 'new',
  ASSIGNED = 'assigned',
  ON_THE_WAY = 'on_the_way',
  ARRIVED = 'arrived',
  IN_PROGRESS = 'in_progress',
  PENDING_COMPLETION = 'pending_completion',
  COMPLETED = 'completed',
  CANCELLED_BY_CUSTOMER = 'cancelled_by_customer',
  CANCELLED_BY_WORKER = 'cancelled_by_worker',
  PENDING = 'pending',
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  customerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  technicianId?: Types.ObjectId;

  @Prop({ required: true })
  service: string;

  @Prop({ required: true })
  description: string;

  @Prop()
  image?: string;

  @Prop({ type: [Number], required: true })
  location: [number, number]; // [longitude, latitude]

  @Prop()
  address?: string;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.NEW })
  status: OrderStatus;

  @Prop()
  rating?: number;

  @Prop()
  completionImage?: string;

  @Prop()
  cancellationReason?: string;

  @Prop({ default: 10000 })
  fee: number;

  @Prop({ default: false })
  isAutoAssigned: boolean;
}

export const OrderSchema = SchemaFactory.createForClass(Order);