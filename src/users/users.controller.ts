import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import {
  UpdateProfileDto,
  CreateNannyProfileDto,
  CreateClientProfileDto,
  CreateChildDto,
} from './dto/user.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@GetUser('userId') userId: string) {
    return this.usersService.findById(userId);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateProfile(
    @GetUser('userId') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(userId, updateProfileDto);
  }

  @Post('nanny-profile')
  @ApiOperation({ summary: 'Create nanny profile (nanny role only)' })
  @ApiResponse({
    status: 201,
    description: 'Nanny profile created successfully',
  })
  @ApiResponse({ status: 400, description: 'User must have NANNY role' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createNannyProfile(
    @GetUser('userId') userId: string,
    @Body() createNannyProfileDto: CreateNannyProfileDto,
  ) {
    return this.usersService.createNannyProfile(userId, createNannyProfileDto);
  }

  @Put('nanny-profile')
  @ApiOperation({ summary: 'Update nanny profile' })
  @ApiResponse({
    status: 200,
    description: 'Nanny profile updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateNannyProfile(
    @GetUser('userId') userId: string,
    @Body() updateData: Partial<CreateNannyProfileDto>,
  ) {
    return this.usersService.updateNannyProfile(userId, updateData);
  }

  @Post('client-profile')
  @ApiOperation({ summary: 'Create client profile (client role only)' })
  @ApiResponse({
    status: 201,
    description: 'Client profile created successfully',
  })
  @ApiResponse({ status: 400, description: 'User must have CLIENT role' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createClientProfile(
    @GetUser('userId') userId: string,
    @Body() createClientProfileDto: CreateClientProfileDto,
  ) {
    return this.usersService.createClientProfile(userId, createClientProfileDto);
  }

  @Post('children')
  @ApiOperation({ summary: 'Add a child to client profile' })
  @ApiResponse({
    status: 201,
    description: 'Child added successfully',
  })
  @ApiResponse({ status: 404, description: 'Client profile not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async addChild(@GetUser('userId') userId: string, @Body() createChildDto: CreateChildDto) {
    return this.usersService.addChild(userId, createChildDto);
  }

  @Get('nannies/search')
  @ApiOperation({ summary: 'Search for nannies with filters' })
  @ApiQuery({ name: 'city', required: false, description: 'Filter by city' })
  @ApiQuery({
    name: 'minRate',
    required: false,
    description: 'Minimum hourly rate',
  })
  @ApiQuery({
    name: 'maxRate',
    required: false,
    description: 'Maximum hourly rate',
  })
  @ApiQuery({
    name: 'minExperience',
    required: false,
    description: 'Minimum years of experience',
  })
  @ApiQuery({
    name: 'specialties',
    required: false,
    description: 'Comma-separated specialties',
  })
  @ApiQuery({
    name: 'latitude',
    required: false,
    description: 'Latitude for location-based search',
  })
  @ApiQuery({
    name: 'longitude',
    required: false,
    description: 'Longitude for location-based search',
  })
  @ApiQuery({
    name: 'radius',
    required: false,
    description: 'Search radius in kilometers',
  })
  @ApiResponse({
    status: 200,
    description: 'List of nannies matching the criteria',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async searchNannies(@Query() filters: any) {
    return this.usersService.searchNannies({
      city: filters.city,
      minRate: filters.minRate ? parseFloat(filters.minRate) : undefined,
      maxRate: filters.maxRate ? parseFloat(filters.maxRate) : undefined,
      minExperience: filters.minExperience ? parseInt(filters.minExperience) : undefined,
      specialties: filters.specialties ? filters.specialties.split(',') : undefined,
      latitude: filters.latitude ? parseFloat(filters.latitude) : undefined,
      longitude: filters.longitude ? parseFloat(filters.longitude) : undefined,
      radius: filters.radius ? parseFloat(filters.radius) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}
