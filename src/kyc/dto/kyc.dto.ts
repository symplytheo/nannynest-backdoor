import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsEnum, IsString } from 'class-validator';

export class CreateKYCDto {
  @ApiProperty({
    example: ['CPR', 'First Aid', 'Newborn Care'],
    description: 'Array of skills and certifications',
    type: [String],
  })
  @IsArray()
  skills: string[];

  @ApiProperty({
    example: true,
    description: 'Whether the nanny has a driver license',
  })
  @IsBoolean()
  hasDriverLicense: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether the nanny has a car',
  })
  @IsBoolean()
  hasCar: boolean;
}

export class UploadDocumentDto {
  @ApiProperty({
    enum: [
      'GOVERNMENT_ID',
      'DRIVERS_LICENSE',
      'PASSPORT',
      'CERTIFICATE',
      'BACKGROUND_CHECK',
      'CPR_CERTIFICATE',
      'FIRST_AID_CERTIFICATE',
      'OTHER',
    ],
    example: 'GOVERNMENT_ID',
    description: 'Type of document being uploaded',
  })
  @IsEnum([
    'GOVERNMENT_ID',
    'DRIVERS_LICENSE',
    'PASSPORT',
    'CERTIFICATE',
    'BACKGROUND_CHECK',
    'CPR_CERTIFICATE',
    'FIRST_AID_CERTIFICATE',
    'OTHER',
  ])
  type:
    | 'GOVERNMENT_ID'
    | 'DRIVERS_LICENSE'
    | 'PASSPORT'
    | 'CERTIFICATE'
    | 'BACKGROUND_CHECK'
    | 'CPR_CERTIFICATE'
    | 'FIRST_AID_CERTIFICATE'
    | 'OTHER';

  @ApiProperty({
    example: 'https://storage.example.com/documents/id.pdf',
    description: 'URL where the document is stored',
  })
  @IsString()
  fileUrl: string;

  @ApiProperty({
    example: 'drivers_license.pdf',
    description: 'Original filename of the document',
  })
  @IsString()
  fileName: string;
}

export class ReviewKYCDto {
  @ApiProperty({
    enum: ['APPROVED', 'REJECTED'],
    example: 'APPROVED',
    description: 'KYC review decision',
  })
  @IsEnum(['APPROVED', 'REJECTED'])
  status: 'APPROVED' | 'REJECTED';

  @ApiPropertyOptional({
    example: 'Document quality is insufficient',
    description: 'Reason for rejection (required if status is REJECTED)',
  })
  @IsString()
  rejectionNote?: string;
}
