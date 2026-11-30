import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VerificationProvider, VerifiedIdentity } from './verification-provider.interface';

const BASE = 'https://api.digitallocker.gov.in/public/oauth2';

@Injectable()
export class DigiLockerProvider implements VerificationProvider {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;

  constructor(config: ConfigService) {
    this.clientId = config.getOrThrow<string>('DL_CLIENT_ID');
    this.clientSecret = config.getOrThrow<string>('DL_CLIENT_SECRET');
    this.redirectUri = config.getOrThrow<string>('DL_REDIRECT_URI');
  }

  buildAuthUrl({ state, codeChallenge }: { state: string; codeChallenge: string }): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });
    return `${BASE}/1/authorize?${params}`;
  }

  async verify({ code, codeVerifier }: { code: string; codeVerifier: string }): Promise<VerifiedIdentity> {
    const tokenRes = await fetch(`${BASE}/1/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.redirectUri,
        code_verifier: codeVerifier,
      }),
    });
    if (!tokenRes.ok) throw new BadRequestException('DigiLocker token exchange failed');
    const { access_token } = await tokenRes.json();
    const auth = { Authorization: `Bearer ${access_token}` };

    const userRes = await fetch(`${BASE}/1/user`, { headers: auth });
    if (!userRes.ok) throw new BadRequestException('Could not fetch DigiLocker user');
    const user = await userRes.json();

    await fetch(`${BASE}/1/revoke`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token: access_token, token_type_hint: 'access_token' }),
    }).catch(() => undefined);

    return { name: user?.name };
  }
}
