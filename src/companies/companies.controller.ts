import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { CreateCompanyTechnicianDto, UpdateTechnicianStatusDto } from '../dto/auth.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('companies')
@UseGuards(JwtAuthGuard)
export class CompaniesController {
  constructor(private companiesService: CompaniesService) {}

  @Post('technicians')
  createTechnician(@Request() req, @Body() createDto: CreateCompanyTechnicianDto) {
    return this.companiesService.createTechnician(req.user.userId, createDto);
  }

  @Get('technicians')
  getCompanyTechnicians(@Request() req) {
    return this.companiesService.getCompanyTechnicians(req.user.userId);
  }

  @Get('technicians/available')
  getAvailableTechnicians(@Request() req) {
    return this.companiesService.getAvailableTechnicians(req.user.userId);
  }

  @Put('technicians/:id/status')
  updateTechnicianStatus(
    @Request() req,
    @Param('id') technicianId: string,
    @Body() updateDto: UpdateTechnicianStatusDto
  ) {
    return this.companiesService.updateTechnicianStatus(req.user.userId, technicianId, updateDto);
  }

  @Put('technicians/:technicianId/assign-order/:orderId')
  assignOrderToTechnician(
    @Request() req,
    @Param('technicianId') technicianId: string,
    @Param('orderId') orderId: string
  ) {
    return this.companiesService.assignOrderToTechnician(req.user.userId, orderId, technicianId);
  }

  @Delete('technicians/:id')
  deleteTechnician(@Request() req, @Param('id') technicianId: string) {
    return this.companiesService.deleteTechnician(req.user.userId, technicianId);
  }
}