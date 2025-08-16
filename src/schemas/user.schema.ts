import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserType {
  CUSTOMER = 'customer',
  TECHNICIAN = 'technician',
  COMPANY = 'company',
  GAS_STATION = 'gas_station',
  ADMIN = 'admin',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  phone: string;

  @Prop()
  firstName?: string;

  @Prop()
  lastName?: string;

  @Prop()
  email?: string;

  @Prop()
  password?: string;

  @Prop({ type: String, enum: UserType, required: true })
  userType: UserType;

  @Prop()
  residenceArea?: string;

  @Prop()
  currentLocationArea?: string;

  @Prop({ type: [Number] })
  location?: [number, number]; // [longitude, latitude]

  @Prop([String])
  services?: string[];

  @Prop([String])
  serviceAreas?: string[];

  @Prop({ default: 0 })
  balance: number;

  @Prop({ default: 0 })
  customerRating: number;

  @Prop({ default: 0 })
  internalRating: number;

  @Prop({ default: 0 })
  successfulOrders: number;

  @Prop({ default: 0 })
  totalOrders: number;

  @Prop()
  idCopy?: string;

  @Prop()
  referralSource?: string;

  @Prop()
  companyName?: string;

  @Prop()
  tradeName?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop()
  qrCode?: string;

  @Prop({ default: 50000 })
  debtLimit: number;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Create geospatial index for location-based queries
UserSchema.index({ location: '2dsphere' });