import { Test, TestingModule } from '@nestjs/testing';
import { DigiLockerOAuthService } from './digilocker-oauth.service';
import { PrismaService } from '../prisma/prisma.service';
import { VERIFICATION_PROVIDER } from './providers/verification-provider.interface';
import { MockProvider } from './providers/mock.provider';
import { DigiLockerProvider } from './providers/digilocker.provider';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '../../prisma/generated/client';

describe('DigiLockerOAuthService & Providers', () => {
  let service: DigiLockerOAuthService;
  let mockProvider: MockProvider;

  const mockPrisma = {
    digiLockerSession: {
      create: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    ownerProfile: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn((promises) => Promise.all(promises)),
  };

  const mockConfig = {
    get: jest.fn((key: string, defaultValue?: any) => {
      if (key === 'DIGILOCKER_MODE') return 'mock';
      return defaultValue;
    }),
    getOrThrow: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockProvider = new MockProvider(mockConfig as unknown as ConfigService);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DigiLockerOAuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfig },
        { provide: VERIFICATION_PROVIDER, useValue: mockProvider },
      ],
    }).compile();

    service = module.get<DigiLockerOAuthService>(DigiLockerOAuthService);
  });

  describe('createAuthUrl', () => {
    it('creates a session in database and returns auth url from provider', async () => {
      mockPrisma.digiLockerSession.create.mockResolvedValue({ id: 'session-1' });

      const url = await service.createAuthUrl('user-1');

      expect(mockPrisma.digiLockerSession.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: 'user-1',
          state: expect.any(String),
          codeVerifier: expect.any(String),
          expiresAt: expect.any(Date),
        }),
      });

      expect(url).toContain('code=mock-code');
      expect(url).toContain('state=');
    });
  });

  describe('completeVerification', () => {
    it('validates session, updates ownerProfile to ACTIVATED, payoutEnabled true, and user to Role.OWNER', async () => {
      const validSession = {
        id: 'session-1',
        state: 'valid-state',
        codeVerifier: 'verifier-123',
        userId: 'user-1',
        expiresAt: new Date(Date.now() + 60000),
      };

      const ownerProfile = {
        id: 'op-1',
        userId: 'user-1',
        kycStatus: 'PENDING',
      };

      mockPrisma.digiLockerSession.findUnique.mockResolvedValue(validSession);
      mockPrisma.digiLockerSession.delete.mockResolvedValue(validSession);
      mockPrisma.ownerProfile.findUnique.mockResolvedValue(ownerProfile);
      mockPrisma.ownerProfile.update.mockResolvedValue({ ...ownerProfile, kycStatus: 'ACTIVATED' });
      mockPrisma.user.update.mockResolvedValue({ id: 'user-1', role: Role.OWNER, digilockerVerified: true });

      const verifySpy = jest.spyOn(mockProvider, 'verify');

      await service.completeVerification('mock-code', 'valid-state');

      expect(mockPrisma.digiLockerSession.findUnique).toHaveBeenCalledWith({
        where: { state: 'valid-state' },
      });
      expect(mockPrisma.digiLockerSession.delete).toHaveBeenCalledWith({
        where: { id: 'session-1' },
      });
      expect(mockPrisma.ownerProfile.findUnique).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
      });
      expect(verifySpy).toHaveBeenCalledWith({
        code: 'mock-code',
        codeVerifier: 'verifier-123',
      });
      expect(mockPrisma.$transaction).toHaveBeenCalled();
      expect(mockPrisma.ownerProfile.update).toHaveBeenCalledWith({
        where: { id: 'op-1' },
        data: {
          kycStatus: 'ACTIVATED',
          payoutEnabled: true,
          kycRejectionReason: null,
        },
      });
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          role: Role.OWNER,
          digilockerVerified: true,
          digilockerVerifiedAt: expect.any(Date),
        },
      });
    });

    it('returns idempotently if kycStatus is already ACTIVATED', async () => {
      const validSession = {
        id: 'session-1',
        state: 'valid-state',
        codeVerifier: 'verifier-123',
        userId: 'user-1',
        expiresAt: new Date(Date.now() + 60000),
      };

      const ownerProfile = {
        id: 'op-1',
        userId: 'user-1',
        kycStatus: 'ACTIVATED',
      };

      mockPrisma.digiLockerSession.findUnique.mockResolvedValue(validSession);
      mockPrisma.digiLockerSession.delete.mockResolvedValue(validSession);
      mockPrisma.ownerProfile.findUnique.mockResolvedValue(ownerProfile);

      const verifySpy = jest.spyOn(mockProvider, 'verify');

      await service.completeVerification('mock-code', 'valid-state');

      expect(verifySpy).not.toHaveBeenCalled();
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it('throws BadRequestException if owner profile is not found', async () => {
      const validSession = {
        id: 'session-1',
        state: 'valid-state',
        codeVerifier: 'verifier-123',
        userId: 'user-1',
        expiresAt: new Date(Date.now() + 60000),
      };

      mockPrisma.digiLockerSession.findUnique.mockResolvedValue(validSession);
      mockPrisma.digiLockerSession.delete.mockResolvedValue(validSession);
      mockPrisma.ownerProfile.findUnique.mockResolvedValue(null);

      await expect(
        service.completeVerification('mock-code', 'valid-state'),
      ).rejects.toThrow(new BadRequestException('Please complete business details first'));
    });

    it('throws BadRequestException when session is expired', async () => {
      const expiredSession = {
        id: 'session-1',
        state: 'expired-state',
        codeVerifier: 'verifier-123',
        userId: 'user-1',
        expiresAt: new Date(Date.now() - 1000),
      };

      mockPrisma.digiLockerSession.findUnique.mockResolvedValue(expiredSession);

      await expect(
        service.completeVerification('mock-code', 'expired-state'),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when session is not found', async () => {
      mockPrisma.digiLockerSession.findUnique.mockResolvedValue(null);

      await expect(
        service.completeVerification('mock-code', 'nonexistent-state'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('MockProvider', () => {
    it('builds callback auth url with state', () => {
      const authUrl = mockProvider.buildAuthUrl({ state: 'my-state', codeChallenge: 'challenge' });
      expect(authUrl).toBe('http://localhost:4000/digilocker/callback?code=mock-code&state=my-state');
    });

    it('verify returns Mock User identity', async () => {
      const result = await mockProvider.verify();
      expect(result).toEqual({ name: 'Mock User' });
    });
  });

  describe('DigiLockerProvider', () => {
    it('builds auth url with code challenge', () => {
      const liveConfig = {
        getOrThrow: jest.fn((key: string) => {
          if (key === 'DL_CLIENT_ID') return 'client-123';
          if (key === 'DL_CLIENT_SECRET') return 'secret-123';
          if (key === 'DL_REDIRECT_URI') return 'https://dev.nammastore.online/digilocker/callback';
          throw new Error(`Unexpected key ${key}`);
        }),
      } as unknown as ConfigService;

      const liveProvider = new DigiLockerProvider(liveConfig);
      const url = liveProvider.buildAuthUrl({ state: 's123', codeChallenge: 'c123' });
      expect(url).toContain('https://api.digitallocker.gov.in/public/oauth2/1/authorize');
      expect(url).toContain('client_id=client-123');
      expect(url).toContain('code_challenge=c123');
      expect(url).toContain('code_challenge_method=S256');
    });
  });
});
