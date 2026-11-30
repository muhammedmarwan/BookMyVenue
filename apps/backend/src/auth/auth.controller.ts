import { Controller, Post, Body, UseGuards, Get, HttpCode, HttpStatus, Res, Req, UnauthorizedException } from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { ContinueDto } from './dto/continue.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { CompleteSignupDto } from './dto/complete-signup.dto';
import { UpgradeToOwnerDto } from './dto/upgrade-to-owner.dto';
import { ResubmitKycDto } from './dto/resubmit-kyc.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { issueCsrfToken } from './guards/csrf.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Get('csrf')
  @HttpCode(HttpStatus.OK)
  getCsrfToken(@Res({ passthrough: true }) res: Response) {
    console.log("csrf token endpoint hit")
    const token = issueCsrfToken(res);
    return { csrfToken: token };
  }

  @Post('continue')
  @HttpCode(HttpStatus.OK)
  continue(@Body() dto: ContinueDto) {
    return this.authService.continue(dto);
  }

  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  resendOtp(@Body() dto: ResendOtpDto) {
    return this.authService.resendOtp(dto);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() dto: VerifyOtpDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.verifyOtp(dto);

    // If it's an existing user, it returns a token. Otherwise it returns { requiresSignup: true, ... }
    if ('refreshToken' in result) {
      res.cookie('refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/api/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      const { refreshToken, ...rest } = result;
      return rest;
    }

    return result;
  }

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signup(@Body() dto: CompleteSignupDto, @Res({ passthrough: true }) res: Response) {
    const { refreshToken, ...result } = await this.authService.completeSignup(dto);

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return result;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const oldRefreshToken = req.cookies['refresh_token'];
    if (!oldRefreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }

    const { refreshToken, ...result } = await this.authService.refresh({ refreshToken: oldRefreshToken });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@CurrentUser() user: any, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(user.id);
    res.clearCookie('refresh_token', { path: '/api/auth' });
    return { message: 'Logged out successfully' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  getProfile(@CurrentUser() user: any) {
    return user;
  }

  @UseGuards(JwtAuthGuard)
  @Post('upgrade-owner')
  @HttpCode(HttpStatus.OK)
  upgradeToOwner(@CurrentUser() user: any, @Body() dto: UpgradeToOwnerDto) {
    return this.authService.upgradeToOwner(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('resubmit-kyc')
  @HttpCode(HttpStatus.OK)
  resubmitKyc(@CurrentUser() user: any, @Body() dto: ResubmitKycDto) {
    return this.authService.resubmitKyc(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('kyc-status')
  @HttpCode(HttpStatus.OK)
  getKycStatus(@CurrentUser() user: any) {
    return this.authService.getKycStatus(user.id);
  }
}
