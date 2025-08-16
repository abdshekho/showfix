import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserType } from './schemas/user.schema';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userModel = app.get<Model<User>>(getModelToken(User.name));

  // Create admin user
  const adminExists = await userModel.findOne({ email: 'admin@showfix.com' });
  
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await userModel.create({
      email: 'admin@showfix.com',
      password: hashedPassword,
      userType: UserType.ADMIN,
      firstName: 'Admin',
      lastName: 'User',
      phone: '+1234567890',
      isActive: true,
      isVerified: true,
    });
    
    console.log('Admin user created: admin@showfix.com / admin123');
  } else {
    console.log('Admin user already exists');
  }

  // Create sample gas station
  const gasStationExists = await userModel.findOne({ userType: UserType.GAS_STATION });
  
  if (!gasStationExists) {
    await userModel.create({
      phone: '+1234567891',
      userType: UserType.GAS_STATION,
      companyName: 'Sample Gas Station',
      location: [-74.006, 40.7128], // NYC coordinates
      balance: 100000,
      isActive: true,
      isVerified: true,
    });
    
    console.log('Sample gas station created');
  }

  await app.close();
}

seed().catch(console.error);