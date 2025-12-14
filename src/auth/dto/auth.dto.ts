import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    example: 'user@nannynest.com',
    description: 'User email address',
  })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    example: 'SecurePassword123',
    description: 'User password (optional for OAuth)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  @IsOptional()
  password?: string;

  @ApiPropertyOptional({
    example: '+2348012345678',
    description: 'User phone number',
  })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    example: 'CLIENT',
    enum: ['NANNY', 'CLIENT'],
    description: 'User role',
  })
  @IsEnum(['NANNY', 'CLIENT'])
  role: 'NANNY' | 'CLIENT';

  @ApiPropertyOptional({
    example: 'LOCAL',
    enum: ['LOCAL', 'GOOGLE'],
    description: 'Authentication provider',
  })
  @IsEnum(['LOCAL', 'GOOGLE'])
  @IsOptional()
  provider?: 'LOCAL' | 'GOOGLE';

  @ApiPropertyOptional({
    description: 'OAuth provider ID',
  })
  @IsString()
  @IsOptional()
  providerId?: string;
}

export class LoginDto {
  @ApiProperty({
    example: 'user@nannynest.com',
    description: 'User email address',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'SecurePassword123',
    description: 'User password',
  })
  @IsString()
  @MinLength(8)
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Refresh token',
  })
  @IsString()
  refreshToken: string;
}
