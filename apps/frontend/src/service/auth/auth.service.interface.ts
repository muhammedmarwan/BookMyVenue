import { RequestOptions } from '../base-service';
import {
  ContinueRequest,
  ResendOtpRequest,
  VerifyOtpRequest,
  CompleteSignupRequest,
  AuthResponse,
  AuthUser,
  LogoutResponse,
  VerifyApiResponse,
} from '@/types/auth/auth';

export interface IAuthService {
  continue(data: ContinueRequest, options?: RequestOptions): Promise<any>;
  resendOtp(data: ResendOtpRequest, options?: RequestOptions): Promise<any>;
  verify(data: VerifyOtpRequest, options?: RequestOptions): Promise<VerifyApiResponse>;
  signup(data: CompleteSignupRequest, options?: RequestOptions): Promise<AuthResponse>;
  refresh(options?: RequestOptions): Promise<{ accessToken: string }>;
  logout(options?: RequestOptions): Promise<LogoutResponse>;
  getProfile(options?: RequestOptions): Promise<AuthUser>;
  upgradeOwner(
    data: { businessName: string; businessType: string; panNumber: string; gstin?: string },
    options?: RequestOptions
  ): Promise<{
    ownerProfile: { id: string; businessName: string; kycStatus: string };
    message: string;
  }>;
  linkBankAccount(
    data: { accountNumber: string; ifscCode: string; beneficiaryName: string },
    options?: RequestOptions
  ): Promise<{ message: string }>;
  verifyOwnerKyc(
    data: { aadhaarNumber: string },
    options?: RequestOptions
  ): Promise<{ message: string }>;
  initiateDigiLocker(options?: RequestOptions): Promise<{ redirectUrl: string; requestId: string }>;
  verifyDigiLocker(
    data: { code: string; state: string; requestId: string },
    options?: RequestOptions
  ): Promise<{ message: string; aadhaarData: { name: string; dob: string; address: string } }>;
  getKycStatus(options?: RequestOptions): Promise<{ kycStatus: string; rejectionReason?: string; payoutEnabled: boolean }>;
}
