import { Controller, Get, Put, Body, UseGuards, Request, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  getProfile(@Request() req) {
    return this.usersService.getProfile(req.user.userId);
  }

  @Put('location')
  updateLocation(@Request() req, @Body('location') location: [number, number]) {
    return this.usersService.updateLocation(req.user.userId, location);
  }

  @Get('technicians/nearby')
  getNearbyTechnicians(
    @Query('service') service: string,
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius?: number
  ) {
    return this.usersService.getNearbyTechnicians(service, [lng, lat], radius);
  }

  @Get('gas-stations/nearby')
  getNearbyGasStations(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius?: number
  ) {
    return this.usersService.getNearbyGasStations([lng, lat], radius);
  }

  @Get('leaderboard')
  getLeaderboard() {
    return this.usersService.getLeaderboard();
  }
}