import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RequestPayoutDto, AddTipDto } from "./dto/wallet.dto";

@Injectable()
export class WalletService {
  constructor(private prisma: PrismaService) {}

  async getWallet(userId: string) {
    let wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    // Create wallet if it doesn't exist
    if (!wallet) {
      wallet = await this.prisma.wallet.create({
        data: {
          userId,
          balance: 0,
          totalEarnings: 0,
          pendingEarnings: 0,
          availableBalance: 0,
        },
      });
    }

    return wallet;
  }

  async getTransactions(userId: string) {
    return this.prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }

  async getEarningsSummary(userId: string) {
    const wallet = await this.getWallet(userId);

    // Get completed bookings count
    const completedBookings = await this.prisma.booking.count({
      where: {
        nannyId: userId,
        status: "COMPLETED",
      },
    });

    // Get this month's earnings
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyTransactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        type: "BOOKING_PAYMENT",
        status: "COMPLETED",
        createdAt: { gte: startOfMonth },
      },
    });

    const monthlyEarnings = monthlyTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

    // Get pending payments
    const pendingPayments = await this.prisma.payment.findMany({
      where: {
        booking: { nannyId: userId },
        status: "HELD",
      },
    });

    const pendingAmount = pendingPayments.reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      wallet,
      completedBookings,
      monthlyEarnings,
      pendingAmount,
      pendingPaymentsCount: pendingPayments.length,
    };
  }

  async requestPayout(userId: string, requestPayoutDto: RequestPayoutDto) {
    const { amount, bankName, accountNumber, accountName } = requestPayoutDto;

    // Check wallet balance
    const wallet = await this.getWallet(userId);

    if (Number(wallet.availableBalance) < amount) {
      throw new BadRequestException("Insufficient balance");
    }

    // Generate payout reference
    const reference = `PAYOUT-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    // Create payout request
    const payout = await this.prisma.payout.create({
      data: {
        nannyId: userId,
        amount,
        bankName,
        accountNumber,
        accountName,
        reference,
        status: "PENDING",
      },
    });

    // Deduct from wallet
    await this.prisma.wallet.update({
      where: { userId },
      data: {
        availableBalance: { decrement: amount },
      },
    });

    // Create transaction record
    await this.prisma.transaction.create({
      data: {
        userId,
        type: "PAYOUT",
        status: "PENDING",
        amount: -amount, // Negative for withdrawal
        reference,
        description: `Payout to ${bankName} - ${accountNumber}`,
      },
    });

    return payout;
  }

  async getPayouts(userId: string) {
    return this.prisma.payout.findMany({
      where: { nannyId: userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async addTip(userId: string, addTipDto: AddTipDto) {
    const { bookingId, amount, message } = addTipDto;

    // Verify booking exists and user is client
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    if (booking.clientId !== userId) {
      throw new BadRequestException("Only the client can add tips");
    }

    if (!booking.payment) {
      throw new BadRequestException("No payment exists for this booking");
    }

    // Update payment with tip
    await this.prisma.payment.update({
      where: { id: booking.payment.id },
      data: {
        tipAmount: { increment: amount },
      },
    });

    // Add to nanny's wallet
    await this.prisma.wallet.upsert({
      where: { userId: booking.nannyId },
      create: {
        userId: booking.nannyId,
        balance: amount,
        totalEarnings: amount,
        availableBalance: amount,
      },
      update: {
        balance: { increment: amount },
        totalEarnings: { increment: amount },
        availableBalance: { increment: amount },
      },
    });

    // Create transaction
    const transaction = await this.prisma.transaction.create({
      data: {
        userId: booking.nannyId,
        type: "TIP",
        status: "COMPLETED",
        amount,
        bookingId,
        description: message || `Tip from booking ${bookingId}`,
      },
    });

    return {
      message: "Tip added successfully",
      transaction,
    };
  }
}
