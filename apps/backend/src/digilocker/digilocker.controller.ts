import { Controller, Post, Get, Query, Res, UseGuards, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { DigiLockerOAuthService } from './digilocker-oauth.service';

@Controller(['digilocker', 'api/digilocker'])
export class DigiLockerController {
  constructor(
    private readonly digiLockerOAuthService: DigiLockerOAuthService,
    private readonly configService: ConfigService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('start')
  async start(@CurrentUser() user: any) {
    const userId = user?.id || user?.sub;
    if (!userId) {
      throw new BadRequestException('User ID not found');
    }
    const url = await this.digiLockerOAuthService.createAuthUrl(userId);
    return { url };
  }

  @Get('callback')
  async callback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Query('error') error: string,
    @Res() res: Response,
  ) {
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ?? 'http://localhost:4000';

    if (error || !code || !state) {
      return res.redirect(`${frontendUrl}/onboarding?kyc=failed`);
    }

    try {
      await this.digiLockerOAuthService.completeVerification(code, state);
      return res.redirect(`${frontendUrl}/onboarding?kyc=success`);
    } catch {
      return res.redirect(`${frontendUrl}/onboarding?kyc=failed`);
    }
  }
}
