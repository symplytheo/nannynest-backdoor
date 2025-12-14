import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CreatePaymentDto, VerifyPaymentDto, ReleasePaymentDto } from './dto/payment.dto';

@ApiTags('Payments')
@ApiBearerAuth('JWT-auth')
@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create payment for a booking (Client only)' })
  @ApiResponse({
    status: 201,
    description: 'Payment initialized successfully',
    example: {
      payment: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        bookingId: '987e6543-e21b-12d3-a456-426614174999',
        amount: 20000,
        tipAmount: 2000,
        status: 'PENDING',
        paystackReference: 'PAY-1234567890-abc123',
      },
      authorizationUrl: 'https://checkout.paystack.com/pay/PAY-1234567890-abc123',
      reference: 'PAY-1234567890-abc123',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 400, description: 'Payment already exists' })
  async createPayment(
    @GetUser('userId') userId: string,
    @Body() createPaymentDto: CreatePaymentDto,
  ) {
    return this.paymentsService.createPayment(userId, createPaymentDto);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify payment with Paystack reference' })
  @ApiResponse({
    status: 200,
    description: 'Payment verified and held in escrow',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      status: 'HELD',
      heldAt: '2025-12-20T09:00:00.000Z',
    },
  })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  async verifyPayment(@Body() verifyPaymentDto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(verifyPaymentDto.reference);
  }

  @Post('release')
  @ApiOperation({ summary: 'Release payment to nanny (Admin or automated after completion)' })
  @ApiResponse({
    status: 200,
    description: 'Payment released to nanny wallet',
    example: {
      payment: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        status: 'RELEASED',
        releasedAt: '2025-12-20T17:30:00.000Z',
      },
      wallet: {
        balance: 20000,
        availableBalance: 20000,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 400, description: 'Payment not in correct status' })
  async releasePayment(@Body() releasePaymentDto: ReleasePaymentDto) {
    return this.paymentsService.releasePayment(releasePaymentDto.paymentId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get payment history for authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'List of payments',
    example: [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        amount: 20000,
        status: 'RELEASED',
        createdAt: '2025-12-20T08:00:00.000Z',
        booking: {
          id: '987e6543-e21b-12d3-a456-426614174999',
          startTime: '2025-12-20T09:00:00.000Z',
        },
      },
    ],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getPaymentHistory(@GetUser('userId') userId: string) {
    return this.paymentsService.getPaymentHistory(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment details by ID' })
  @ApiParam({ name: 'id', description: 'Payment ID' })
  @ApiResponse({
    status: 200,
    description: 'Payment details',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      amount: 20000,
      tipAmount: 2000,
      status: 'HELD',
      heldAt: '2025-12-20T09:00:00.000Z',
      booking: {
        id: '987e6543-e21b-12d3-a456-426614174999',
        startTime: '2025-12-20T09:00:00.000Z',
        endTime: '2025-12-20T17:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  async getPaymentById(@Param('id') paymentId: string, @GetUser('userId') userId: string) {
    return this.paymentsService.getPaymentById(paymentId, userId);
  }
}
