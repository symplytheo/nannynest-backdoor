import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { KycService } from './kyc.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CreateKYCDto, UploadDocumentDto } from './dto/kyc.dto';

@ApiTags('KYC')
@ApiBearerAuth('JWT-auth')
@Controller('kyc')
@UseGuards(JwtAuthGuard)
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post()
  @ApiOperation({ summary: 'Create KYC profile' })
  @ApiResponse({
    status: 201,
    description: 'KYC profile created successfully',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      userId: '987e6543-e21b-12d3-a456-426614174999',
      skills: ['CPR', 'First Aid', 'Newborn Care'],
      hasDriverLicense: true,
      hasCar: false,
      status: 'PENDING',
      submittedAt: null,
      reviewedAt: null,
      createdAt: '2025-01-01T12:00:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createKYC(@GetUser('userId') userId: string, @Body() createKYCDto: CreateKYCDto) {
    return this.kycService.createKYC(userId, createKYCDto);
  }

  @Post('documents')
  @ApiOperation({ summary: 'Upload KYC document' })
  @ApiResponse({
    status: 201,
    description: 'Document uploaded successfully',
    example: {
      id: '456e7890-e12b-12d3-a456-426614174111',
      kycId: '123e4567-e89b-12d3-a456-426614174000',
      type: 'GOVERNMENT_ID',
      fileUrl: 'https://storage.example.com/documents/id.pdf',
      fileName: 'drivers_license.pdf',
      uploadedAt: '2025-01-01T12:05:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'KYC profile not found' })
  async uploadDocument(
    @GetUser('userId') userId: string,
    @Body() uploadDocumentDto: UploadDocumentDto,
  ) {
    return this.kycService.uploadDocument(userId, uploadDocumentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user KYC profile' })
  @ApiResponse({
    status: 200,
    description: 'KYC profile retrieved successfully',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      userId: '987e6543-e21b-12d3-a456-426614174999',
      skills: ['CPR', 'First Aid', 'Newborn Care'],
      hasDriverLicense: true,
      hasCar: false,
      status: 'APPROVED',
      submittedAt: '2025-01-01T12:10:00.000Z',
      reviewedAt: '2025-01-02T10:30:00.000Z',
      documents: [
        {
          id: '456e7890-e12b-12d3-a456-426614174111',
          type: 'GOVERNMENT_ID',
          fileUrl: 'https://storage.example.com/documents/id.pdf',
          fileName: 'drivers_license.pdf',
        },
      ],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'KYC profile not found' })
  async getKYC(@GetUser('userId') userId: string) {
    return this.kycService.getKYC(userId);
  }

  @Post('submit')
  @ApiOperation({ summary: 'Submit KYC for admin review' })
  @ApiResponse({
    status: 200,
    description: 'KYC submitted for review successfully',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      status: 'SUBMITTED',
      submittedAt: '2025-01-01T12:15:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'KYC profile not found' })
  @ApiResponse({ status: 400, description: 'KYC already submitted or missing required documents' })
  async submitForReview(@GetUser('userId') userId: string) {
    return this.kycService.submitForReview(userId);
  }
}
