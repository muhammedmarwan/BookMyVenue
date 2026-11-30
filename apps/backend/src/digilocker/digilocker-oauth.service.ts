import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '../../prisma/generated/client';
import { VERIFICATION_PROVIDER } from './providers/verification-provider.interface';
import type { VerificationProvider } from './providers/verification-provider.interface';

const b64url = (b: Buffer) =>
  b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

@Injectable()
export class DigiLockerOAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Inject(VERIFICATION_PROVIDER) private readonly provider: VerificationProvider,
  ) {}

  async createAuthUrl(userId: string): Promise<string> {
    const state = b64url(randomBytes(16));
    const codeVerifier = b64url(randomBytes(32));
    const codeChallenge = b64url(createHash('sha256').update(codeVerifier).digest());

    await this.prisma.digiLockerSession.create({
      data: { state, codeVerifier, userId, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    });

    return this.provider.buildAuthUrl({ state, codeChallenge });
  }

  async completeVerification(code: string, state: string): Promise<void> {
    const session = await this.prisma.digiLockerSession.findUnique({ where: { state } });
    if (!session || session.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired state');
    }

    await this.prisma.digiLockerSession.delete({ where: { id: session.id } });

    const ownerProfile = await this.prisma.ownerProfile.findUnique({
      where: { userId: session.userId },
    });
    if (!ownerProfile) {
      throw new BadRequestException('Please complete business details first');
    }

    // Idempotent check
    if (ownerProfile.kycStatus === 'ACTIVATED' || ownerProfile.kycStatus === 'KYC_VERIFIED') {
      return;
    }

    // Verify token with provider
    const verifiedIdentity = await this.provider.verify({
      code,
      codeVerifier: session.codeVerifier,
    });

    // Name-match verification (skip in mock mode)
    const mode = this.config.get<string>('DIGILOCKER_MODE', 'mock');
    if (mode !== 'mock') {
      const user = await this.prisma.user.findUnique({ where: { id: session.userId } });
      const firstName = (user?.firstName || '').toLowerCase().trim();
      const lastName = (user?.lastName || '').toLowerCase().trim();
      const verifiedName = (verifiedIdentity.name || '').toLowerCase().trim();

      const nameMatches =
        (firstName && verifiedName.includes(firstName)) ||
        (lastName && verifiedName.includes(lastName));

      if (!nameMatches) {
        await this.prisma.ownerProfile.update({
          where: { userId: session.userId },
          data: { kycStatus: 'REJECTED', kycRejectionReason: 'Name mismatch' },
        });
        throw new BadRequestException(
          `Verification failed: Document name (${verifiedIdentity.name ?? ''}) doesn't match account.`,
        );
      }
    }

    // Single transaction: update owner profile and user
    await this.prisma.$transaction([
      this.prisma.ownerProfile.update({
        where: { id: ownerProfile.id },
        data: {
          kycStatus: 'ACTIVATED',
          payoutEnabled: true,
          kycRejectionReason: null,
        },
      }),
      this.prisma.user.update({
        where: { id: session.userId },
        data: {
          role: Role.OWNER,
          digilockerVerified: true,
          digilockerVerifiedAt: new Date(),
        },
      }),
    ]);
  }
}
