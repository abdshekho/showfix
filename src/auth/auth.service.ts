import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserType } from '../schemas/user.schema';
import { LoginDto, VerifyOtpDto, RegisterCustomerDto, RegisterTechnicianDto, AdminLoginDto, RegisterCompanyDto } from '../dto/auth.dto';

@Injectable()
export class AuthService {
  private otpStore = new Map<string, { otp: string; expires: Date }>();

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async sendOtp(loginDto: LoginDto) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
    
    this.otpStore.set(loginDto.phone, { otp, expires });
    
    // In production, send SMS here
    console.log(`OTP for ${loginDto.phone}: ${otp}`);
    
    return { message: 'OTP sent successfully' };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const stored = this.otpStore.get(verifyOtpDto.phone);
    
    if (!stored || stored.expires < new Date() || stored.otp !== verifyOtpDto.otp) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    this.otpStore.delete(verifyOtpDto.phone);

    let user = await this.userModel.findOne({ phone: verifyOtpDto.phone });
    
    if (!user) {
      user = await this.userModel.create({
        phone: verifyOtpDto.phone,
        userType: UserType.CUSTOMER,
      });
    }

    const token = this.jwtService.sign({ userId: user._id, userType: user.userType });
    
    return { token, user, isNewUser: !user.firstName };
  }

  async registerCustomer(registerDto: RegisterCustomerDto) {
    const user = await this.userModel.findOneAndUpdate(
      { phone: registerDto.phone },
      { ...registerDto, userType: UserType.CUSTOMER },
      { new: true, upsert: true }
    );

    return { user };
  }

  async registerTechnician(registerDto: RegisterTechnicianDto) {
    const user = await this.userModel.create({
      ...registerDto,
      userType: UserType.TECHNICIAN,
      qrCode: `tech_${Date.now()}`,
    });

    return { user };
  }

  async registerCompany(registerDto: RegisterCompanyDto) {
    const user = await this.userModel.create({
      ...registerDto,
      userType: UserType.COMPANY,
      qrCode: `company_${Date.now()}`,
    });

    return { user };
  }

  async adminLogin(adminLoginDto: AdminLoginDto) {
    const user = await this.userModel.findOne({ 
      email: adminLoginDto.email,
      userType: UserType.ADMIN 
    });

    if (!user || !await bcrypt.compare(adminLoginDto.password, user.password)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({ userId: user._id, userType: user.userType });
    
    return { token, user };
  }
}