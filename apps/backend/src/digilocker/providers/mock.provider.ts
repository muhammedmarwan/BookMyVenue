import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VerificationProvider, VerifiedIdentity } from './verification-provider.interface';

@Injectable()
export class MockProvider implements VerificationProvider {
  constructor(private config: ConfigService) {}

  buildAuthUrl({ state }: { state: string; codeChallenge: string }): string {
    const redirect =
      this.config.get<string>('DL_REDIRECT_URI') ?? 'http://localhost:4000/digilocker/callback';
    return `${redirect}?code=mock-code&state=${encodeURIComponent(state)}`;
  }

  async verify(): Promise<VerifiedIdentity> {
    return { name: 'Mock User' };
  }
}
