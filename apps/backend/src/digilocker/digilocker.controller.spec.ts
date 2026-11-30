import { Test, TestingModule } from '@nestjs/testing';
import { DigiLockerController } from './digilocker.controller';
import { DigiLockerOAuthService } from './digilocker-oauth.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException } from '@nestjs/common';
import type { Response } from 'express';

describe('DigiLockerController (unit)', () => {
  let controller: DigiLockerController;
  let service: DigiLockerOAuthService;
  let config: ConfigService;

  const mockService = {
    createAuthUrl: jest.fn(),
    completeVerification: jest.fn(),
  };

  const mockConfig = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DigiLockerController],
      providers: [
        { provide: DigiLockerOAuthService, useValue: mockService },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    controller = module.get<DigiLockerController>(DigiLockerController);
    service = module.get<DigiLockerOAuthService>(DigiLockerOAuthService);
    config = module.get<ConfigService>(ConfigService);
  });

  describe('start', () => {
    it('returns auth url for user', async () => {
      mockService.createAuthUrl.mockResolvedValue('https://example.com/auth');
      const result = await controller.start({ id: 'user-123' });

      expect(result).toEqual({ url: 'https://example.com/auth' });
      expect(mockService.createAuthUrl).toHaveBeenCalledWith('user-123');
    });

    it('handles user with sub property', async () => {
      mockService.createAuthUrl.mockResolvedValue('https://example.com/auth');
      const result = await controller.start({ sub: 'sub-456' });

      expect(result).toEqual({ url: 'https://example.com/auth' });
      expect(mockService.createAuthUrl).toHaveBeenCalledWith('sub-456');
    });

    it('throws BadRequestException if no user id or sub', async () => {
      await expect(controller.start(null)).rejects.toThrow(BadRequestException);
    });
  });

  describe('callback', () => {
    it('verifies and redirects to onboarding success without exposing details', async () => {
      mockConfig.get.mockReturnValue('http://localhost:3000');
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.callback('mock-code', 'state-123', '', res);

      expect(mockService.completeVerification).toHaveBeenCalledWith('mock-code', 'state-123');
      expect(res.redirect).toHaveBeenCalledWith('http://localhost:3000/onboarding?kyc=success');
    });

    it('redirects to onboarding failed when error query is present', async () => {
      mockConfig.get.mockReturnValue('http://localhost:3000');
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.callback('mock-code', 'state-123', 'access_denied', res);
      expect(res.redirect).toHaveBeenCalledWith('http://localhost:3000/onboarding?kyc=failed');
      expect(mockService.completeVerification).not.toHaveBeenCalled();
    });

    it('redirects to onboarding failed when code or state is missing', async () => {
      mockConfig.get.mockReturnValue('http://localhost:3000');
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.callback('', 'state-123', '', res);
      expect(res.redirect).toHaveBeenCalledWith('http://localhost:3000/onboarding?kyc=failed');

      await controller.callback('code', '', '', res);
      expect(res.redirect).toHaveBeenCalledWith('http://localhost:3000/onboarding?kyc=failed');
    });

    it('redirects to onboarding failed when verification throws without exposing details', async () => {
      mockConfig.get.mockReturnValue('http://localhost:3000');
      mockService.completeVerification.mockRejectedValueOnce(new Error('Sensitive internal error'));
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.callback('mock-code', 'bad-state', '', res);
      expect(res.redirect).toHaveBeenCalledWith('http://localhost:3000/onboarding?kyc=failed');
    });
  });
});
