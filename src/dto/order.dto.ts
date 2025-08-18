/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsString, IsOptional, IsArray, IsNumber, IsBoolean, IsEnum, Min, Max } from 'class-validator';
import { OrderStatus } from '../schemas/order.schema';

export class CreateOrderDto {
  @IsString()
  service: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsArray()
  @IsNumber({}, { each: true })
  location: [number, number];

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsBoolean()
  isAutoAssigned?: boolean;
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;

  @IsOptional()
  @IsString()
  cancellationReason?: string;

  @IsOptional()
  @IsString()
  completionImage?: string;
}

export class RateOrderDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;
}