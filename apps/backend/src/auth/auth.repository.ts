import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  User,
  RefreshToken,
  OwnerProfile,
  WebhookEvent,
  Role,
  KycStatus,
  Prisma,
} from '../../prisma/generated/client';

export type UserWithOwnerProfile = User & {
  ownerProfile: OwnerProfile | null;
};

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ── User Operations ──

  async findUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findUserById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async findUserByIdWithOwnerProfile(id: string): Promise<UserWithOwnerProfile | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: { ownerProfile: true },
    });
  }

  async createUser(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  async updateUser(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async updateUserRole(id: string, role: Role): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { role },
    });
  }

  // ── Refresh Token Operations ──

  async createRefreshToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<RefreshToken> {
    return this.prisma.refreshToken.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findActiveRefreshTokensByUserId(userId: string): Promise<RefreshToken[]> {
    return this.prisma.refreshToken.findMany({
      where: {
        userId,
        revokedAt: null,
      },
    });
  }

  async revokeRefreshToken(id: string): Promise<RefreshToken> {
    return this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<Prisma.BatchPayload> {
    return this.prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  // ── Owner Profile Operations ──

  async findOwnerProfileByUserId(userId: string): Promise<OwnerProfile | null> {
    return this.prisma.ownerProfile.findUnique({
      where: { userId },
    });
  }

  async findOwnerProfileByPaymentAccountId(paymentAccountId: string): Promise<OwnerProfile | null> {
    return this.prisma.ownerProfile.findUnique({
      where: { paymentAccountId },
    });
  }

  async createOwnerProfile(
    data: Prisma.OwnerProfileUncheckedCreateInput,
  ): Promise<OwnerProfile> {
    return this.prisma.ownerProfile.create({
      data,
    });
  }

  async updateOwnerProfile(
    id: string,
    data: Prisma.OwnerProfileUpdateInput,
  ): Promise<OwnerProfile> {
    return this.prisma.ownerProfile.update({
      where: { id },
      data,
    });
  }

  async updateOwnerProfileByUserId(
    userId: string,
    data: Prisma.OwnerProfileUpdateInput,
  ): Promise<OwnerProfile> {
    return this.prisma.ownerProfile.update({
      where: { userId },
      data,
    });
  }

  async activateOwnerAccount(ownerProfileId: string, userId: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.ownerProfile.update({
        where: { id: ownerProfileId },
        data: {
          kycStatus: KycStatus.ACTIVATED,
          payoutEnabled: true,
          kycRejectionReason: null,
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { role: Role.OWNER },
      }),
    ]);
  }

  async createWebhookEvent(
    provider: string,
    eventId: string,
    eventType: string,
  ): Promise<WebhookEvent> {
    return this.prisma.webhookEvent.create({
      data: {
        provider,
        eventId,
        eventType,
      },
    });
  }
}
