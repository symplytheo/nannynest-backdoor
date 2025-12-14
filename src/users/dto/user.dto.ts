import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsArray, IsOptional, IsDateString, Min, Max } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'John', description: 'First name' })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe', description: 'Last name' })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/photo.jpg',
    description: 'Profile photo URL',
  })
  @IsString()
  @IsOptional()
  photoUrl?: string;

  @ApiPropertyOptional({
    example: 'Experienced childcare provider',
    description: 'User bio',
  })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({
    example: '123 Main Street',
    description: 'Street address',
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: 'Lagos', description: 'City' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ example: 'Lagos State', description: 'State/Province' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ example: 'Nigeria', description: 'Country' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: 6.5244, description: 'Latitude coordinate' })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiPropertyOptional({
    example: 3.3792,
    description: 'Longitude coordinate',
  })
  @IsNumber()
  @IsOptional()
  longitude?: number;
}

export class CreateNannyProfileDto {
  @ApiProperty({ example: 5, description: 'Years of experience' })
  @IsNumber()
  @Min(0)
  experience: number;

  @ApiProperty({ example: 2500, description: 'Hourly rate in NGN' })
  @IsNumber()
  @Min(0)
  hourlyRate: number;

  @ApiProperty({
    example: { monday: ['9:00-17:00'], tuesday: ['9:00-17:00'] },
    description: 'Weekly availability schedule',
  })
  availability: any;

  @ApiProperty({
    example: ['Newborn care', 'Special needs'],
    description: 'Childcare specialties',
    type: [String],
  })
  @IsArray()
  specialties: string[];

  @ApiPropertyOptional({
    example: ['English', 'Yoruba'],
    description: 'Languages spoken',
    type: [String],
  })
  @IsArray()
  @IsOptional()
  languages?: string[];

  @ApiPropertyOptional({
    example: 'Passionate about childcare with CPR certification',
    description: 'Professional bio',
  })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({
    example: 15,
    description: 'Maximum travel radius in kilometers',
  })
  @IsNumber()
  @IsOptional()
  maxTravelRadius?: number;
}

export class CreateClientProfileDto {
  @ApiPropertyOptional({
    example: 'Family of 4 with 2 young children',
    description: 'Household information',
  })
  @IsString()
  @IsOptional()
  householdInfo?: string;
}

export class CreateChildDto {
  @ApiProperty({ example: 'Emma', description: 'Child name' })
  @IsString()
  name: string;

  @ApiProperty({
    example: '2020-05-15',
    description: 'Date of birth (ISO format)',
  })
  @IsDateString()
  dateOfBirth: Date;

  @ApiPropertyOptional({ example: 'Female', description: 'Gender' })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiPropertyOptional({ example: 'Peanuts', description: 'Known allergies' })
  @IsString()
  @IsOptional()
  allergies?: string;

  @ApiPropertyOptional({
    example: 'None',
    description: 'Special needs or requirements',
  })
  @IsString()
  @IsOptional()
  specialNeeds?: string;
}
