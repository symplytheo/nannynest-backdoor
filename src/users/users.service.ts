import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import {
  UpdateProfileDto,
  CreateNannyProfileDto,
  CreateClientProfileDto,
  CreateChildDto,
} from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        nannyProfile: true,
        clientProfile: {
          include: {
            children: true,
          },
        },
        kyc: true,
        wallet: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.profile) {
      return this.prisma.profile.update({
        where: { userId },
        data: updateProfileDto,
      });
    } else {
      return this.prisma.profile.create({
        data: {
          ...updateProfileDto,
          userId,
          firstName: updateProfileDto.firstName || '',
          lastName: updateProfileDto.lastName || '',
        },
      });
    }
  }

  async createNannyProfile(userId: string, createNannyProfileDto: CreateNannyProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'NANNY') {
      throw new BadRequestException('User must have NANNY role');
    }

    return this.prisma.nannyProfile.create({
      data: {
        ...createNannyProfileDto,
        userId,
      },
    });
  }

  async updateNannyProfile(userId: string, updateData: Partial<CreateNannyProfileDto>) {
    return this.prisma.nannyProfile.update({
      where: { userId },
      data: updateData,
    });
  }

  async createClientProfile(userId: string, createClientProfileDto: CreateClientProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'CLIENT') {
      throw new BadRequestException('User must have CLIENT role');
    }

    return this.prisma.clientProfile.create({
      data: {
        ...createClientProfileDto,
        userId,
      },
    });
  }

  async addChild(userId: string, createChildDto: CreateChildDto) {
    const clientProfile = await this.prisma.clientProfile.findUnique({
      where: { userId },
    });

    if (!clientProfile) {
      throw new NotFoundException('Client profile not found');
    }

    return this.prisma.child.create({
      data: {
        ...createChildDto,
        clientProfileId: clientProfile.id,
      },
    });
  }

  async searchNannies(filters: {
    city?: string;
    minRate?: number;
    maxRate?: number;
    minExperience?: number;
    specialties?: string[];
    latitude?: number;
    longitude?: number;
    radius?: number;
  }) {
    const where: any = {
      role: 'NANNY',
      isActive: true,
      nannyProfile: {
        isAvailable: true,
      },
    };

    if (filters.city) {
      where.profile = {
        city: {
          contains: filters.city,
          mode: 'insensitive',
        },
      };
    }

    const nannies = await this.prisma.user.findMany({
      where,
      include: {
        profile: true,
        nannyProfile: true,
        kyc: {
          select: {
            status: true,
          },
        },
      },
    });

    // Filter by rate and experience
    let filteredNannies = nannies;

    if (filters.minRate !== undefined || filters.maxRate !== undefined) {
      filteredNannies = filteredNannies.filter((nanny) => {
        const rate = Number(nanny.nannyProfile?.hourlyRate || 0);
        if (filters.minRate !== undefined && rate < filters.minRate) return false;
        if (filters.maxRate !== undefined && rate > filters.maxRate) return false;
        return true;
      });
    }

    if (filters.minExperience !== undefined) {
      filteredNannies = filteredNannies.filter(
        (nanny) => (nanny.nannyProfile?.experience || 0) >= filters.minExperience!,
      );
    }

    if (filters.specialties && filters.specialties.length > 0) {
      filteredNannies = filteredNannies.filter((nanny) =>
        filters.specialties!.some((specialty) =>
          nanny.nannyProfile?.specialties.includes(specialty),
        ),
      );
    }

    return filteredNannies.map((nanny) => {
      const { password, ...nannyWithoutPassword } = nanny;
      return nannyWithoutPassword;
    });
  }
}
