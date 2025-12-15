import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../common/prisma.service";
import { CreatePaymentDto } from "./dto/payment.dto";

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async createPayment(userId: string, createPaymentDto: CreatePaymentDto) {
    const { bookingId, amount, tipAmount } = createPaymentDto;

    // Verify booking exists and user is the client
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    if (booking.clientId !== userId) {
      throw new BadRequestException("Only the client can create payment for this booking");
    }

    // Check if payment already exists
    const existingPayment = await this.prisma.payment.findUnique({
      where: { bookingId },
    });

    if (existingPayment) {
      throw new BadRequestException("Payment already exists for this booking");
    }

    // Generate payment reference
    const reference = `PAY-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    // Create payment
    const payment = await this.prisma.payment.create({
      data: {
        bookingId,
        amount,
        tipAmount: tipAmount || 0,
        status: "PENDING",
        paystackReference: reference,
      },
      include: {
        booking: true,
      },
    });

    // In production, you would initialize Paystack payment here
    // and return the authorization URL

    return {
      payment,
      authorizationUrl: `https://checkout.paystack.com/pay/${reference}`,
      reference,
    };
  }

  async verifyPayment(reference: string) {
    // In production, verify with Paystack API
    // For now, we'll simulate verification

    const payment = await this.prisma.payment.findUnique({
      where: { paystackReference: reference },
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    // Update payment status to HELD (escrow)
    const updatedPayment = await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "HELD",
        heldAt: new Date(),
      },
      include: {
        booking: true,
      },
    });

    // get client Id from booking

    const userId = await this.prisma.booking
      .findUnique({
        where: { id: payment.bookingId },
      })
      .then((b) => b?.clientId || "");

    // Create transaction record
    await this.prisma.transaction.create({
      data: {
        userId,
        type: "BOOKING_PAYMENT",
        status: "COMPLETED",
        amount: payment.amount,
        bookingId: payment.bookingId,
        paymentId: payment.id,
        reference: reference,
        description: `Payment for booking ${payment.bookingId}`,
      },
    });

    return updatedPayment;
  }

  async releasePayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { booking: true },
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    if (payment.status !== "HELD") {
      throw new BadRequestException("Payment must be in HELD status to release");
    }

    // Release payment to nanny's wallet
    const nannyWallet = await this.prisma.wallet.upsert({
      where: { userId: payment.booking.nannyId },
      create: {
        userId: payment.booking.nannyId,
        balance: payment.amount,
        totalEarnings: payment.amount,
        availableBalance: payment.amount,
      },
      update: {
        balance: { increment: payment.amount },
        totalEarnings: { increment: payment.amount },
        availableBalance: { increment: payment.amount },
      },
    });

    // Update payment status
    const updatedPayment = await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: "RELEASED",
        releasedAt: new Date(),
      },
    });

    // Create transaction for nanny
    await this.prisma.transaction.create({
      data: {
        userId: payment.booking.nannyId,
        type: "BOOKING_PAYMENT",
        status: "COMPLETED",
        amount: payment.amount,
        bookingId: payment.bookingId,
        paymentId: payment.id,
        description: `Earnings from booking ${payment.bookingId}`,
      },
    });

    return { payment: updatedPayment, wallet: nannyWallet };
  }

  async getPaymentHistory(userId: string) {
    return this.prisma.payment.findMany({
      where: {
        booking: {
          OR: [{ clientId: userId }, { nannyId: userId }],
        },
      },
      include: {
        booking: {
          select: {
            id: true,
            startTime: true,
            endTime: true,
            location: true,
            clientId: true,
            nannyId: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getPaymentById(paymentId: string, userId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: true,
      },
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    // Verify user has access
    if (payment.booking.clientId !== userId && payment.booking.nannyId !== userId) {
      throw new BadRequestException("You do not have access to this payment");
    }

    return payment;
  }
}
