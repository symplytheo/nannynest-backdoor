import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsArray, IsObject } from 'class-validator';

export class CreateJournalEntryDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Booking ID for this journal entry',
  })
  @IsString()
  bookingId: string;

  @ApiProperty({
    enum: ['MEAL', 'NAP', 'DIAPER', 'ACTIVITY', 'MOOD', 'NOTE', 'PHOTO'],
    example: 'MEAL',
    description: 'Type of journal entry',
  })
  @IsEnum(['MEAL', 'NAP', 'DIAPER', 'ACTIVITY', 'MOOD', 'NOTE', 'PHOTO'])
  type: string;

  @ApiPropertyOptional({
    example: 'Lunch Time',
    description: 'Title of the entry',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    example: 'Child ate all vegetables and enjoyed the meal',
    description: 'Description of the entry',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: ['https://storage.example.com/photos/meal1.jpg'],
    description: 'Array of media URLs (photos/videos)',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];

  @ApiPropertyOptional({
    example: {
      mealType: 'lunch',
      foodItems: ['rice', 'chicken', 'vegetables'],
      amountEaten: 'all',
      napDuration: 120,
      diaperType: 'wet',
      mood: 'happy',
      temperature: '36.5',
    },
    description: 'Additional structured metadata for the entry',
  })
  @IsOptional()
  @IsObject()
  metadata?: any;
}

export class UpdateJournalEntryDto {
  @ApiPropertyOptional({
    example: 'Updated Lunch Time',
    description: 'Updated title',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    example: 'Updated description',
    description: 'Updated description',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: ['https://storage.example.com/photos/meal2.jpg'],
    description: 'Updated media URLs',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];

  @ApiPropertyOptional({
    example: { mood: 'very happy' },
    description: 'Updated metadata',
  })
  @IsOptional()
  @IsObject()
  metadata?: any;
}
