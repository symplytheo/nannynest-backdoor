import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateBookingDto,
  UpdateBookingStatusDto,
  StartBookingDto,
  EndBookingDto,
} from "./dto/booking.dto";

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async createBooking(clientId: string, createBookingDto: CreateBookingDto) {
    const { nannyId, startTime, endTime, hourlyRate, ...rest } = createBookingDto;

    // Calculate total amount based on hours
    const start = new Date(startTime);
    const end = new Date(endTime);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    const totalAmount = hours * hourlyRate;

    // Verify nanny exists
    const nanny = await this.prisma.user.findUnique({
      where: { id: nannyId },
    });

    if (!nanny || nanny.role !== "NANNY") {
      throw new NotFoundException("Nanny not found");
    }

    // Create booking
    const booking = await this.prisma.booking.create({
      data: {
        ...rest,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        hourlyRate,
        totalAmount,
        clientId,
        nannyId,
        clients: {
          create: { userId: clientId },
        },
        nannies: {
          create: { userId: nannyId },
        },
      },
      include: {
        clients: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        nannies: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
                nannyProfile: true,
              },
            },
          },
        },
      },
    });

    return booking;
  }

  async getBookings(userId: string, role: string) {
    const where = role === "NANNY" ? { nannyId: userId } : { clientId: userId };

    return this.prisma.booking.findMany({
      where,
      include: {
        clients: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        nannies: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
                nannyProfile: true,
              },
            },
          },
        },
        payment: true,
      },
      orderBy: { startTime: "desc" },
    });
  }

  async getUpcomingBookings(userId: string, role: string) {
    const where =
      role === "NANNY"
        ? { nannyId: userId, startTime: { gte: new Date() }, status: "ACCEPTED" }
        : { clientId: userId, startTime: { gte: new Date() } };

    return this.prisma.booking.findMany({
      where,
      include: {
        clients: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        nannies: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
                nannyProfile: true,
              },
            },
          },
        },
      },
      orderBy: { startTime: "asc" },
    });
  }

  async getBookingById(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        clients: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
                clientProfile: {
                  include: {
                    children: true,
                  },
                },
              },
            },
          },
        },
        nannies: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
                nannyProfile: true,
              },
            },
          },
        },
        payment: true,
        journal: {
          include: {
            entries: {
              orderBy: { timestamp: "desc" },
            },
          },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    // Verify user has access to this booking
    if (booking.clientId !== userId && booking.nannyId !== userId) {
      throw new ForbiddenException("You do not have access to this booking");
    }

    return booking;
  }

  async updateBookingStatus(bookingId: string, userId: string, updateDto: UpdateBookingStatusDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    // Verify user has permission to update status
    if (booking.clientId !== userId && booking.nannyId !== userId) {
      throw new ForbiddenException("You do not have permission to update this booking");
    }

    // Business logic for status transitions
    const { status, note, cancellationReason } = updateDto;

    const updateData: any = { status };

    if (status === "CANCELLED") {
      if (!cancellationReason) {
        throw new BadRequestException("Cancellation reason is required");
      }
      updateData.cancelledAt = new Date();
      updateData.cancelledBy = userId;
      updateData.cancellationReason = cancellationReason;
      if (note) {
        updateData.cancellationNote = note;
      }
    }

    if (status === "REJECTED" && !note) {
      throw new BadRequestException("Note is required for rejection");
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
      include: {
        clients: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        nannies: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
                nannyProfile: true,
              },
            },
          },
        },
      },
    });
  }

  async startBooking(bookingId: string, userId: string, startDto: StartBookingDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    if (booking.nannyId !== userId) {
      throw new ForbiddenException("Only the nanny can start the booking");
    }

    if (booking.status !== "ACCEPTED") {
      throw new BadRequestException("Booking must be accepted before starting");
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "IN_PROGRESS",
        actualStartTime: new Date(startDto.actualStartTime),
      },
    });
  }

  async endBooking(bookingId: string, userId: string, endDto: EndBookingDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    if (booking.nannyId !== userId) {
      throw new ForbiddenException("Only the nanny can end the booking");
    }

    if (booking.status !== "IN_PROGRESS") {
      throw new BadRequestException("Booking must be in progress to end it");
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "COMPLETED",
        actualEndTime: new Date(endDto.actualEndTime),
      },
    });
  }
}
