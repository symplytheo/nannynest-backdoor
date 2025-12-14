import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateJournalEntryDto, UpdateJournalEntryDto } from './dto/journal.dto';

@Injectable()
export class JournalService {
  constructor(private prisma: PrismaService) {}

  async createEntry(userId: string, createDto: CreateJournalEntryDto) {
    const { bookingId, ...entryData } = createDto;

    // Verify booking exists and user is the nanny
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.nannyId !== userId) {
      throw new ForbiddenException('Only the nanny can add journal entries');
    }

    if (booking.status !== 'IN_PROGRESS' && booking.status !== 'COMPLETED') {
      throw new BadRequestException('Can only add entries for active or completed bookings');
    }

    // Get or create journal for booking
    let journal = await this.prisma.careJournal.findUnique({
      where: { bookingId },
    });

    if (!journal) {
      journal = await this.prisma.careJournal.create({
        data: { bookingId },
      });
    }

    // Create journal entry
    const entry = await this.prisma.journalEntry.create({
      data: {
        journalId: journal.id,
        ...entryData,
      },
    });

    return entry;
  }

  async getBookingJournal(bookingId: string, userId: string) {
    // Verify booking exists and user has access
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.clientId !== userId && booking.nannyId !== userId) {
      throw new ForbiddenException('You do not have access to this booking journal');
    }

    // Get journal with entries
    const journal = await this.prisma.careJournal.findUnique({
      where: { bookingId },
      include: {
        entries: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!journal) {
      return {
        bookingId,
        entries: [],
      };
    }

    return journal;
  }

  async getEntriesByType(bookingId: string, userId: string, type: string) {
    // Verify access
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.clientId !== userId && booking.nannyId !== userId) {
      throw new ForbiddenException('You do not have access to this booking journal');
    }

    const journal = await this.prisma.careJournal.findUnique({
      where: { bookingId },
    });

    if (!journal) {
      return [];
    }

    return this.prisma.journalEntry.findMany({
      where: {
        journalId: journal.id,
        type,
      },
      orderBy: { timestamp: 'desc' },
    });
  }

  async updateEntry(entryId: string, userId: string, updateDto: UpdateJournalEntryDto) {
    const entry = await this.prisma.journalEntry.findUnique({
      where: { id: entryId },
      include: {
        journal: {
          include: {
            booking: true,
          },
        },
      },
    });

    if (!entry) {
      throw new NotFoundException('Journal entry not found');
    }

    if (entry.journal.booking.nannyId !== userId) {
      throw new ForbiddenException('Only the nanny can update journal entries');
    }

    return this.prisma.journalEntry.update({
      where: { id: entryId },
      data: updateDto,
    });
  }

  async deleteEntry(entryId: string, userId: string) {
    const entry = await this.prisma.journalEntry.findUnique({
      where: { id: entryId },
      include: {
        journal: {
          include: {
            booking: true,
          },
        },
      },
    });

    if (!entry) {
      throw new NotFoundException('Journal entry not found');
    }

    if (entry.journal.booking.nannyId !== userId) {
      throw new ForbiddenException('Only the nanny can delete journal entries');
    }

    await this.prisma.journalEntry.delete({
      where: { id: entryId },
    });

    return { message: 'Entry deleted successfully' };
  }
}
