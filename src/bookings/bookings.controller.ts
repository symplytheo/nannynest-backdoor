import { Controller, Get, Post, Body, Param, Patch, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import {
  CreateBookingDto,
  UpdateBookingStatusDto,
  StartBookingDto,
  EndBookingDto,
} from './dto/booking.dto';

@ApiTags('Bookings')
@ApiBearerAuth('JWT-auth')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking (Client only)' })
  @ApiResponse({
    status: 201,
    description: 'Booking created successfully',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      clientId: '987e6543-e21b-12d3-a456-426614174999',
      nannyId: '456e7890-e12b-12d3-a456-426614174111',
      status: 'REQUESTED',
      startTime: '2025-12-20T09:00:00.000Z',
      endTime: '2025-12-20T17:00:00.000Z',
      location: '123 Main Street, Lagos, Nigeria',
      hourlyRate: 2500,
      totalAmount: 20000,
      childrenIds: ['child-id-1'],
      instructions: 'Please bring first aid kit',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Nanny not found' })
  async createBooking(
    @GetUser('userId') userId: string,
    @Body() createBookingDto: CreateBookingDto,
  ) {
    return this.bookingsService.createBooking(userId, createBookingDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all bookings for the authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'List of bookings',
    example: [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        status: 'ACCEPTED',
        startTime: '2025-12-20T09:00:00.000Z',
        endTime: '2025-12-20T17:00:00.000Z',
        totalAmount: 20000,
      },
    ],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getBookings(@GetUser('userId') userId: string, @GetUser('role') role: string) {
    return this.bookingsService.getBookings(userId, role);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming bookings for the authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'List of upcoming bookings',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUpcomingBookings(@GetUser('userId') userId: string, @GetUser('role') role: string) {
    return this.bookingsService.getUpcomingBookings(userId, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking details by ID' })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Booking details',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      status: 'IN_PROGRESS',
      startTime: '2025-12-20T09:00:00.000Z',
      endTime: '2025-12-20T17:00:00.000Z',
      location: '123 Main Street, Lagos',
      latitude: 6.5244,
      longitude: 3.3792,
      journal: {
        entries: [
          {
            type: 'MEAL',
            title: 'Lunch',
            timestamp: '2025-12-20T12:00:00.000Z',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async getBookingById(@Param('id') bookingId: string, @GetUser('userId') userId: string) {
    return this.bookingsService.getBookingById(bookingId, userId);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update booking status' })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Booking status updated',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      status: 'ACCEPTED',
      updatedAt: '2025-12-20T08:30:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 400, description: 'Invalid status transition' })
  async updateBookingStatus(
    @Param('id') bookingId: string,
    @GetUser('userId') userId: string,
    @Body() updateDto: UpdateBookingStatusDto,
  ) {
    return this.bookingsService.updateBookingStatus(bookingId, userId, updateDto);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start a booking (Nanny only)' })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Booking started',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      status: 'IN_PROGRESS',
      actualStartTime: '2025-12-20T09:05:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Only nanny can start booking' })
  async startBooking(
    @Param('id') bookingId: string,
    @GetUser('userId') userId: string,
    @Body() startDto: StartBookingDto,
  ) {
    return this.bookingsService.startBooking(bookingId, userId, startDto);
  }

  @Post(':id/end')
  @ApiOperation({ summary: 'End a booking (Nanny only)' })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Booking completed',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      status: 'COMPLETED',
      actualEndTime: '2025-12-20T17:10:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Only nanny can end booking' })
  async endBooking(
    @Param('id') bookingId: string,
    @GetUser('userId') userId: string,
    @Body() endDto: EndBookingDto,
  ) {
    return this.bookingsService.endBooking(bookingId, userId, endDto);
  }
}
