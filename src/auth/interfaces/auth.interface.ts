import { UserRole as PrismaUserRole } from '@prisma/client';

export enum UserRole {
  NANNY = 'NANNY',
  CLIENT = 'CLIENT',
  ADMIN = 'ADMIN',
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: PrismaUserRole;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    role: PrismaUserRole;
    isVerified: boolean;
    profileCompleted: boolean;
  };
  accessToken: string;
  refreshToken: string;
}
