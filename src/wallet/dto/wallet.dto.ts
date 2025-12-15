import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsNumber, IsOptional, Min } from "class-validator";

export class RequestPayoutDto {
  @ApiProperty({
    example: 50000,
    description: "Amount to withdraw in kobo (NGN)",
  })
  @IsNumber()
  @Min(1000)
  amount: number;

  @ApiProperty({
    example: "GTBank",
    description: "Bank name",
  })
  @IsString()
  bankName: string;

  @ApiProperty({
    example: "0123456789",
    description: "Account number",
  })
  @IsString()
  accountNumber: string;

  @ApiProperty({
    example: "John Doe",
    description: "Account name",
  })
  @IsString()
  accountName: string;
}

export class AddTipDto {
  @ApiProperty({
    example: "123e4567-e89b-12d3-a456-426614174000",
    description: "Booking ID to add tip to",
  })
  @IsString()
  bookingId: string;

  @ApiProperty({
    example: 5000,
    description: "Tip amount in kobo (NGN)",
  })
  @IsNumber()
  @Min(100)
  amount: number;

  @ApiPropertyOptional({
    example: "Thank you for excellent care!",
    description: "Optional thank you message",
  })
  @IsOptional()
  @IsString()
  message?: string;
}
