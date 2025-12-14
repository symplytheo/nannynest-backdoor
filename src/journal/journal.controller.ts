import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JournalService } from './journal.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CreateJournalEntryDto, UpdateJournalEntryDto } from './dto/journal.dto';

@ApiTags('Care Journal')
@ApiBearerAuth('JWT-auth')
@Controller('journal')
@UseGuards(JwtAuthGuard)
export class JournalController {
  constructor(private readonly journalService: JournalService) {}

  @Post('entry')
  @ApiOperation({ summary: 'Create journal entry (Nanny only)' })
  @ApiResponse({
    status: 201,
    description: 'Journal entry created',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      journalId: '987e6543-e21b-12d3-a456-426614174999',
      type: 'MEAL',
      title: 'Lunch Time',
      description: 'Child ate all vegetables',
      timestamp: '2025-12-20T12:00:00.000Z',
      metadata: {
        mealType: 'lunch',
        foodItems: ['rice', 'chicken', 'vegetables'],
        amountEaten: 'all',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Only nanny can add entries' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async createEntry(@GetUser('userId') userId: string, @Body() createDto: CreateJournalEntryDto) {
    return this.journalService.createEntry(userId, createDto);
  }

  @Get('booking/:bookingId')
  @ApiOperation({ summary: 'Get all journal entries for a booking' })
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Journal entries for booking',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      bookingId: '987e6543-e21b-12d3-a456-426614174999',
      entries: [
        {
          id: '456e7890-e12b-12d3-a456-426614174111',
          type: 'MEAL',
          title: 'Lunch',
          timestamp: '2025-12-20T12:00:00.000Z',
        },
        {
          id: '789e1234-e56b-12d3-a456-426614174222',
          type: 'NAP',
          title: 'Afternoon Nap',
          timestamp: '2025-12-20T14:00:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async getBookingJournal(
    @Param('bookingId') bookingId: string,
    @GetUser('userId') userId: string,
  ) {
    return this.journalService.getBookingJournal(bookingId, userId);
  }

  @Get('booking/:bookingId/type/:type')
  @ApiOperation({ summary: 'Get journal entries by type for a booking' })
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiParam({
    name: 'type',
    description: 'Entry type',
    enum: ['MEAL', 'NAP', 'DIAPER', 'ACTIVITY', 'MOOD', 'NOTE', 'PHOTO'],
  })
  @ApiResponse({
    status: 200,
    description: 'Filtered journal entries',
    example: [
      {
        id: '456e7890-e12b-12d3-a456-426614174111',
        type: 'MEAL',
        title: 'Breakfast',
        timestamp: '2025-12-20T08:00:00.000Z',
      },
    ],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getEntriesByType(
    @Param('bookingId') bookingId: string,
    @Param('type') type: string,
    @GetUser('userId') userId: string,
  ) {
    return this.journalService.getEntriesByType(bookingId, userId, type);
  }

  @Patch('entry/:id')
  @ApiOperation({ summary: 'Update journal entry (Nanny only)' })
  @ApiParam({ name: 'id', description: 'Entry ID' })
  @ApiResponse({
    status: 200,
    description: 'Entry updated',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      title: 'Updated Title',
      description: 'Updated description',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Only nanny can update' })
  @ApiResponse({ status: 404, description: 'Entry not found' })
  async updateEntry(
    @Param('id') entryId: string,
    @GetUser('userId') userId: string,
    @Body() updateDto: UpdateJournalEntryDto,
  ) {
    return this.journalService.updateEntry(entryId, userId, updateDto);
  }

  @Delete('entry/:id')
  @ApiOperation({ summary: 'Delete journal entry (Nanny only)' })
  @ApiParam({ name: 'id', description: 'Entry ID' })
  @ApiResponse({
    status: 200,
    description: 'Entry deleted',
    example: { message: 'Entry deleted successfully' },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Only nanny can delete' })
  @ApiResponse({ status: 404, description: 'Entry not found' })
  async deleteEntry(@Param('id') entryId: string, @GetUser('userId') userId: string) {
    return this.journalService.deleteEntry(entryId, userId);
  }
}
