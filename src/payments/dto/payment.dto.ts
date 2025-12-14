import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Booking ID to create payment for',
  })
  @IsString()
  bookingId: string;

  @ApiProperty({
    example: 20000,
    description: 'Payment amount in kobo (NGN)',
  })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({
    example: 2000,
    description: 'Optional tip amount in kobo',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  tipAmount?: number;
}

export class VerifyPaymentDto {
  @ApiProperty({
    example: 'abc123xyz456',
    description: 'Payment reference from Paystack',
  })
  @IsString()
  reference: string;
}

export class ReleasePaymentDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Payment ID to release',
  })
  @IsString()
  paymentId: string;
}
