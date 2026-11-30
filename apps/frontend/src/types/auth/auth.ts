export interface ContinueRequest {
  email: string;
}

export type Step = 'email' | 'otp' | 'profile'

export interface ResendOtpRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface CompleteSignupRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  dob?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  digilockerVerified?: boolean;
  digilockerVerifiedAt?: string | null;
}

export interface AuthResponse {
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
  requiresSignup?: boolean;
}

export interface LogoutResponse {
  message: string;
}

export type VerifyApiResponse =
  | { requiresSignup: true }
  | { requiresSignup?: false; accessToken: string; refreshToken: string; user: AuthUser }


export type VerifyUiState =
  | { isNewUser: true }
  | { isNewUser: false; user: AuthUser }
