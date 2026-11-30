import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { DigiLockerController } from './digilocker.controller';
import { DigiLockerOAuthService } from './digilocker-oauth.service';
import { VERIFICATION_PROVIDER } from './providers/verification-provider.interface';
import type { VerificationProvider } from './providers/verification-provider.interface';
import { DigiLockerProvider } from './providers/digilocker.provider';
import { MockProvider } from './providers/mock.provider';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [DigiLockerController],
  providers: [
    DigiLockerOAuthService,
    {
      provide: VERIFICATION_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService): VerificationProvider => {
        const mode = config.get<string>('DIGILOCKER_MODE', 'mock');
        if (mode === 'live') return new DigiLockerProvider(config);
        if (config.get('NODE_ENV') === 'production') {
          throw new Error('DIGILOCKER_MODE=mock is not allowed in production');
        }
        return new MockProvider(config);
      },
    },
  ],
  exports: [DigiLockerOAuthService],
})
export class DigiLockerModule {}
