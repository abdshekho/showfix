/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsString, IsPhoneNumber, IsOptional, IsArray, IsNumber } from 'class-validator';
import { UserType } from '../schemas/user.schema'

export class LoginDto {
  @IsPhoneNumber()
  phone: string;
}

export class VerifyOtpDto {
  @IsPhoneNumber("SY")
  phone: string;

  @IsString()
  otp: string;
}

export class RegisterCustomerDto {
  @IsPhoneNumber("SY")
  phone: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  residenceArea: string;

  @IsString()
  currentLocationArea: string;

  @IsArray()
  @IsNumber({}, { each: true })
  location: [number, number];
}

export class RegisterTechnicianDto {
  @IsPhoneNumber()
  phone: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  idCopy: string;

  @IsOptional()
  @IsString()
  referralSource?: string;

  @IsArray()
  @IsString({ each: true })
  services: string[];

  @IsString()
  residenceArea: string;

  @IsArray()
  @IsString({ each: true })
  serviceAreas: string[];
}

export class RegisterCompanyDto {
  @IsPhoneNumber("SY")
  phone: string;

  @IsString()
  companyName: string;

  @IsString()
  tradeName: string;

  @IsArray()
  @IsString({ each: true })
  services: string[];

  @IsArray()
  @IsString({ each: true })
  serviceAreas: string[];
}

export class CreateCompanyTechnicianDto {
  @IsString()
  name: string;

  @IsPhoneNumber("SY")
  phone: string;
}

export class UpdateTechnicianStatusDto {
  @IsString()
  status: 'available' | 'busy';

  @IsOptional()
  @IsString()
  currentOrderId?: string;
}

export class AdminLoginDto {
  @IsString()
  email: string;

  @IsString()
  password: string;
}