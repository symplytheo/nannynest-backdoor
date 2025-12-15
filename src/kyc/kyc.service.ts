import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../common/prisma.service";
import { CreateKYCDto, UploadDocumentDto } from "./dto/kyc.dto";

@Injectable()
export class KycService {
  constructor(private prisma: PrismaService) {}

  async createKYC(userId: string, createKYCDto: CreateKYCDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (user.role !== "NANNY") {
      throw new BadRequestException("KYC is only required for nannies");
    }

    return this.prisma.kYC.create({
      data: {
        userId,
        ...createKYCDto,
      },
    });
  }

  async uploadDocument(userId: string, uploadDocumentDto: UploadDocumentDto) {
    const kyc = await this.prisma.kYC.findUnique({
      where: { userId },
    });

    if (!kyc) {
      throw new NotFoundException("KYC record not found. Please create KYC first.");
    }

    return this.prisma.kYCDocument.create({
      data: {
        kycId: kyc.id,
        ...uploadDocumentDto,
      },
    });
  }

  async getKYC(userId: string) {
    const kyc = await this.prisma.kYC.findUnique({
      where: { userId },
      include: {
        documents: true,
      },
    });

    if (!kyc) {
      throw new NotFoundException("KYC record not found");
    }

    return kyc;
  }

  async submitForReview(userId: string) {
    return this.prisma.kYC.update({
      where: { userId },
      data: {
        status: "UNDER_REVIEW",
      },
    });
  }
}
