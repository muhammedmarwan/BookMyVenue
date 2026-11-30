export const VERIFICATION_PROVIDER = Symbol('VERIFICATION_PROVIDER');

export interface VerifiedIdentity {
  name?: string; // available for an optional name-match check later
}

export interface VerificationProvider {
  buildAuthUrl(args: { state: string; codeChallenge: string }): string;
  verify(args: { code: string; codeVerifier: string }): Promise<VerifiedIdentity>;
}
