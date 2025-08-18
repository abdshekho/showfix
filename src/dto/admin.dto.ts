import { IsString, IsPhoneNumber, IsOptional, IsArray, IsNumber } from 'class-validator';

export class CreateGasStationDto {
  @IsPhoneNumber("SY")
  phone: string;

  @IsString()
  stationName: string;

  @IsString()
  ownerName: string;

  @IsString()
  address: string;

  @IsArray()
  @IsNumber({}, { each: true })
  location: [number, number];

  @IsOptional()
  @IsNumber()
  initialBalance?: number;
}