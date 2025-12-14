import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { RequestPayoutDto, AddTipDto } from './dto/wallet.dto';

@ApiTags('Wallet')
@ApiBearerAuth('JWT-auth')
@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  @ApiOperation({ summary: 'Get wallet balance and details' })
  @ApiResponse({
    status: 200,
    description: 'Wallet details',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      userId: '987e6543-e21b-12d3-a456-426614174999',
      balance: 50000,
      totalEarnings: 150000,
      pendingEarnings: 10000,
      availableBalance: 40000,
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getWallet(@GetUser('userId') userId: string) {
    return this.walletService.getWallet(userId);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get transaction history' })
  @ApiResponse({
    status: 200,
    description: 'List of transactions',
    example: [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        type: 'BOOKING_PAYMENT',
        status: 'COMPLETED',
        amount: 20000,
        description: 'Earnings from booking xyz',
        createdAt: '2025-12-20T17:30:00.000Z',
      },
    ],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getTransactions(@GetUser('userId') userId: string) {
    return this.walletService.getTransactions(userId);
  }

  @Get('earnings')
  @ApiOperation({ summary: 'Get earnings summary (Nanny only)' })
  @ApiResponse({
    status: 200,
    description: 'Earnings summary',
    example: {
      wallet: {
        balance: 50000,
        totalEarnings: 150000,
        availableBalance: 40000,
      },
      completedBookings: 25,
      monthlyEarnings: 45000,
      pendingAmount: 10000,
      pendingPaymentsCount: 2,
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getEarningsSummary(@GetUser('userId') userId: string) {
    return this.walletService.getEarningsSummary(userId);
  }

  @Post('payout')
  @ApiOperation({ summary: 'Request payout (Nanny only)' })
  @ApiResponse({
    status: 201,
    description: 'Payout request created',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      nannyId: '987e6543-e21b-12d3-a456-426614174999',
      amount: 50000,
      bankName: 'GTBank',
      accountNumber: '0123456789',
      accountName: 'John Doe',
      status: 'PENDING',
      reference: 'PAYOUT-1234567890-abc123',
      createdAt: '2025-12-20T18:00:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'Insufficient balance' })
  async requestPayout(
    @GetUser('userId') userId: string,
    @Body() requestPayoutDto: RequestPayoutDto,
  ) {
    return this.walletService.requestPayout(userId, requestPayoutDto);
  }

  @Get('payouts')
  @ApiOperation({ summary: 'Get payout history (Nanny only)' })
  @ApiResponse({
    status: 200,
    description: 'List of payouts',
    example: [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        amount: 50000,
        bankName: 'GTBank',
        accountNumber: '0123456789',
        status: 'COMPLETED',
        processedAt: '2025-12-21T10:00:00.000Z',
      },
    ],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getPayouts(@GetUser('userId') userId: string) {
    return this.walletService.getPayouts(userId);
  }

  @Post('tip')
  @ApiOperation({ summary: 'Add tip for a completed booking (Client only)' })
  @ApiResponse({
    status: 201,
    description: 'Tip added successfully',
    example: {
      message: 'Tip added successfully',
      transaction: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        type: 'TIP',
        amount: 5000,
        description: 'Thank you for excellent care!',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  async addTip(@GetUser('userId') userId: string, @Body() addTipDto: AddTipDto) {
    return this.walletService.addTip(userId, addTipDto);
  }
}
