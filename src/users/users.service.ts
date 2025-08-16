import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument, UserType } from '../schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async getProfile(userId: string) {
    return this.userModel.findById(userId).select('-password');
  }

  async updateLocation(userId: string, location: [number, number]) {
    return this.userModel.findByIdAndUpdate(
      userId,
      { location },
      { new: true }
    );
  }

  async getNearbyTechnicians(service: string, location: [number, number], radius = 10000) {
    return this.userModel.find({
      userType: UserType.TECHNICIAN,
      services: service,
      isActive: true,
      balance: { $gt: -50000 },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: location },
          $maxDistance: radius
        }
      }
    }).sort({ customerRating: -1 });
  }

  async getNearbyGasStations(location: [number, number], radius = 5000) {
    return this.userModel.find({
      userType: UserType.GAS_STATION,
      isActive: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: location },
          $maxDistance: radius
        }
      }
    });
  }

  async getLeaderboard() {
    return this.userModel.find({
      userType: UserType.TECHNICIAN,
      isActive: true
    })
    .sort({ customerRating: -1, successfulOrders: -1 })
    .limit(10)
    .select('firstName lastName customerRating successfulOrders');
  }
}