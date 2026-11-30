import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthRepository } from './auth.repository';
import { ContinueDto } from './dto/continue.dto';
import { CompleteSignupDto } from './dto/complete-signup.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { UpgradeToOwnerDto } from './dto/upgrade-to-owner.dto';
import { ResubmitKycDto } from './dto/resubmit-kyc.dto';
import { HashService } from '../common/utils/hash.utils';
import { MailService } from '../common/services/mail.service';
import { OtpService } from '../common/utils/otp.utils';
import { Role, KycStatus, RefreshToken } from '../../prisma/generated/client';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly hashService: HashService,
    private readonly otpService: OtpService,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
  ) { }

  async continue(dto: ContinueDto) {
    const email = dto.email.toLowerCase();
    const otp = this.otpService.generate();

    await this.redisService.set(`otp:${email}`, otp, 300);

    await this.mailService.sendOtpEmail(email, otp);

    return { message: 'Verification code sent to your email.' };
  }

  async resendOtp(dto: ResendOtpDto) {
    const email = dto.email.toLowerCase();
    const otp = this.otpService.generate();

    // Overwrite the previous OTP in Redis with a fresh 5-minute TTL
    await this.redisService.set(`otp:${email}`, otp, 300);

    // Send the new OTP via email
    await this.mailService.sendOtpEmail(email, otp);

    return { message: 'A new verification code has been sent to your email.' };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const email = dto.email.toLowerCase();

    // Read from Redis
    const storedOtp = await this.redisService.get(`otp:${email}`);

    if (!storedOtp || storedOtp !== dto.otp) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    await this.redisService.del(`otp:${email}`);

    const user = await this.authRepository.findUserByEmail(email);

    if (user) {
      const tokens = await this.generateTokens(user.id, user.email, user.role);

      return {
        ...tokens,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      };
    } else {
      await this.redisService.set(`signup:${email}`, 'verified', 900);

      return {
        requiresSignup: true,
        message: 'Email verified. Please complete your registration.',
      };
    }
  }

  async completeSignup(dto: CompleteSignupDto) {
    const email = dto.email.toLowerCase();

    const isVerified = await this.redisService.get(`signup:${email}`);
    if (!isVerified) {
      throw new UnauthorizedException('Signup session expired or invalid. Please verify your email again.');
    }

    const existingUser = await this.authRepository.findUserByEmail(email);

    if (existingUser) {
      throw new ConflictException('A user with this email already exists.');
    }

    const passwordHash = await this.hashService.hashValue(dto.password);

    const user = await this.authRepository.createUser({
      email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: dto.phone,
      role: Role.CUSTOMER,
      emailVerified: true,
      dob: dto.dob ? new Date(dto.dob) : null,
    });

    await this.redisService.del(`signup:${email}`);

    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async refresh(dto: RefreshTokenDto) {
    try {
      const payload = await this.jwtService.verifyAsync(dto.refreshToken);
      const userId = payload.sub;

      const user = await this.authRepository.findUserById(userId);

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const refreshTokens = await this.authRepository.findActiveRefreshTokensByUserId(user.id);

      let matchedTokenRecord: RefreshToken | null = null;
      for (const tokenRecord of refreshTokens) {
        const isValid = await this.hashService.compareHash(dto.refreshToken, tokenRecord.tokenHash);
        if (isValid && tokenRecord.expiresAt > new Date()) {
          matchedTokenRecord = tokenRecord;
          break;
        }
      }

      if (!matchedTokenRecord) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      await this.authRepository.revokeRefreshToken(matchedTokenRecord.id);

      const tokens = await this.generateTokens(user.id, user.email, user.role);

      return {
        ...tokens,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    await this.authRepository.revokeAllUserRefreshTokens(userId);

    return { message: 'Logged out successfully' };
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN') || '15m') as any,
    });

    const refreshToken = await this.jwtService.signAsync(
      { sub: userId },
      {
        expiresIn: '7d',
      },
    );

    const tokenHash = await this.hashService.hashValue(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.authRepository.createRefreshToken({
      userId,
      tokenHash,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }

  async upgradeToOwner(userId: string, dto: UpgradeToOwnerDto) {
    const user = await this.authRepository.findUserByIdWithOwnerProfile(userId);

    if (!user) throw new UnauthorizedException('User not found');
    if (!user.emailVerified) throw new ForbiddenException('Please verify your email first');
    if (user.role === 'OWNER') throw new ConflictException('User is already an owner');

    if (user.ownerProfile) {
      if (user.ownerProfile.kycStatus === 'PENDING') {
        const updatedProfile = await this.authRepository.updateOwnerProfile(user.ownerProfile.id, {
          businessName: dto.businessName,
          businessType: dto.businessType,
          panNumber: dto.panNumber,
          gstin: dto.gstin,
        });
        return {
          ownerProfile: {
            id: updatedProfile.id,
            businessName: updatedProfile.businessName,
            kycStatus: updatedProfile.kycStatus,
          },
          message: 'Business profile registered. Please proceed with identity verification.',
        };
      }
      throw new ConflictException('Owner profile already exists');
    }

    const ownerProfile = await this.authRepository.createOwnerProfile({
      userId: user.id,
      businessType: dto.businessType,
      businessName: dto.businessName,
      panNumber: dto.panNumber,
      gstin: dto.gstin,
      kycStatus: 'PENDING',
    });

    return {
      ownerProfile: {
        id: ownerProfile.id,
        businessName: ownerProfile.businessName,
        kycStatus: ownerProfile.kycStatus,
      },
      message: 'Business profile registered. Please proceed with identity verification.',
    };
  }

  async resubmitKyc(userId: string, dto: ResubmitKycDto) {
    const ownerProfile = await this.authRepository.findOwnerProfileByUserId(userId);

    if (!ownerProfile) throw new NotFoundException('No owner profile found');
    if (ownerProfile.kycStatus !== 'NEEDS_CLARIFICATION') {
      throw new BadRequestException('No pending clarification to resubmit');
    }

    await this.authRepository.updateOwnerProfile(ownerProfile.id, {
      ...(dto.businessName && { businessName: dto.businessName }),
      ...(dto.panNumber && { panNumber: dto.panNumber }),
      ...(dto.gstin && { gstin: dto.gstin }),
      kycStatus: 'PENDING',
      kycRejectionReason: null,
    });

    return { message: 'Resubmitted successfully. We will notify you once reviewed.' };
  }

  async getKycStatus(userId: string) {
    const ownerProfile = await this.authRepository.findOwnerProfileByUserId(userId);
    if (!ownerProfile) throw new NotFoundException('No owner profile found');

    return {
      kycStatus: ownerProfile.kycStatus,
      rejectionReason: ownerProfile.kycRejectionReason,
      payoutEnabled: ownerProfile.payoutEnabled,
    };
  }
}