import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsDateString,
  IsNumber,
  IsArray,
  IsOptional,
  IsEnum,
  Min,
} from "class-validator";

export class CreateBookingDto {
  @ApiProperty({
    example: "123e4567-e89b-12d3-a456-426614174001",
    description: "ID of the nanny to book",
  })
  @IsString()
  nannyId: string;

  @ApiProperty({
    example: "2025-12-20T09:00:00.000Z",
    description: "Booking start time",
  })
  @IsDateString()
  startTime: string;

  @ApiProperty({
    example: "2025-12-20T17:00:00.000Z",
    description: "Booking end time",
  })
  @IsDateString()
  endTime: string;

  @ApiProperty({
    example: "123 Main Street, Lagos, Nigeria",
    description: "Job location address",
  })
  @IsString()
  location: string;

  @ApiPropertyOptional({
    example: 6.5244,
    description: "Location latitude",
  })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({
    example: 3.3792,
    description: "Location longitude",
  })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty({
    example: ["child-id-1", "child-id-2"],
    description: "Array of child IDs for this booking",
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  childrenIds: string[];

  @ApiProperty({
    example: 2500,
    description: "Hourly rate for the booking",
  })
  @IsNumber()
  @Min(0)
  hourlyRate: number;

  @ApiPropertyOptional({
    example: "Please bring first aid kit. Child has peanut allergy.",
    description: "Special instructions for the nanny",
  })
  @IsOptional()
  @IsString()
  instructions?: string;
}

export class UpdateBookingStatusDto {
  @ApiProperty({
    enum: ["ACCEPTED", "REJECTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
    example: "ACCEPTED",
    description: "New booking status",
  })
  @IsEnum(["ACCEPTED", "REJECTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
  status: string;

  @ApiPropertyOptional({
    example: "Emergency came up, cannot make it",
    description: "Note for status change (required for rejection/cancellation)",
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({
    enum: ["CLIENT_CANCELLED", "NANNY_CANCELLED", "EMERGENCY", "NO_SHOW", "OTHER"],
    example: "EMERGENCY",
    description: "Reason for cancellation (required if status is CANCELLED)",
  })
  @IsOptional()
  @IsEnum(["CLIENT_CANCELLED", "NANNY_CANCELLED", "EMERGENCY", "NO_SHOW", "OTHER"])
  cancellationReason?: string;
}

export class StartBookingDto {
  @ApiProperty({
    example: "2025-12-20T09:05:00.000Z",
    description: "Actual start time of the booking",
  })
  @IsDateString()
  actualStartTime: string;
}

export class EndBookingDto {
  @ApiProperty({
    example: "2025-12-20T17:10:00.000Z",
    description: "Actual end time of the booking",
  })
  @IsDateString()
  actualEndTime: string;
}
