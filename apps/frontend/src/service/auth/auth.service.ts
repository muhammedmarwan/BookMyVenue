import { BaseService } from '../base-service/base-service';
import { BaseServiceOptions, RequestOptions } from '../base-service/types';
import { config } from '@/lib/config';
import { authRefreshToken, getClientAuthToken } from '@/lib/auth/auth-client-apis';
import { IAuthService } from './auth.service.interface';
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

export class AuthService extends BaseService implements IAuthService {
    constructor({
        getToken = getClientAuthToken,
        authRefresh = authRefreshToken,
        hooks,
        ...options
    }: BaseServiceOptions = {}) {
        super(`${config.apiUrl}/auth`, {
            ...options,
            getToken,
            authRefresh,
            hooks,
        });
    }

    continue(data: ContinueRequest, options?: RequestOptions): Promise<any> {
        return this.post<any, ContinueRequest>('/continue', data, options);
    }

    resendOtp(data: ResendOtpRequest, options?: RequestOptions): Promise<any> {
        return this.post<any, ResendOtpRequest>('/resend-otp', data, options);
    }

    verify(data: VerifyOtpRequest, options?: RequestOptions): Promise<VerifyApiResponse> {
        return this.post<VerifyApiResponse, VerifyOtpRequest>('/verify', data, options);
    }

    signup(data: CompleteSignupRequest, options?: RequestOptions): Promise<AuthResponse> {
        return this.post<AuthResponse, CompleteSignupRequest>('/signup', data, options);
    }

    refresh(options?: RequestOptions): Promise<{ accessToken: string }> {
        return this.post<{ accessToken: string }>('/refresh', undefined, options);
    }

    logout(options?: RequestOptions): Promise<LogoutResponse> {
        return this.post<LogoutResponse>('/logout', undefined, options);
    }

    getProfile(options?: RequestOptions): Promise<AuthUser> {
        return this.get<AuthUser>('/me', options);
    }

    upgradeOwner(
        data: { businessName: string; businessType: string; panNumber: string; gstin?: string },
        options?: RequestOptions
    ): Promise<{
        ownerProfile: { id: string; businessName: string; kycStatus: string };
        message: string;
    }> {
        return this.post<{
            ownerProfile: { id: string; businessName: string; kycStatus: string };
            message: string;
        }, typeof data>('/upgrade-owner', data, options);
    }

    linkBankAccount(
        data: { accountNumber: string; ifscCode: string; beneficiaryName: string },
        options?: RequestOptions
    ): Promise<{ message: string }> {
        return this.post<{ message: string }, typeof data>('/owner/link-bank-account', data, options);
    }

    verifyOwnerKyc(
        data: { aadhaarNumber: string },
        options?: RequestOptions
    ): Promise<{ message: string }> {
        return this.post<{ message: string }, typeof data>('/owner/verify-kyc', data, options);
    }

    initiateDigiLocker(options?: RequestOptions): Promise<{ redirectUrl: string; requestId: string }> {
        return this.post<{ redirectUrl: string; requestId: string }, undefined>('/digilocker/initiate', undefined, options);
    }

    verifyDigiLocker(
        data: { code: string; state: string; requestId: string },
        options?: RequestOptions
    ): Promise<{ message: string; aadhaarData: { name: string; dob: string; address: string } }> {
        return this.post<{ message: string; aadhaarData: { name: string; dob: string; address: string } }, typeof data>('/digilocker/verify', data, options);
    }

    getKycStatus(options?: RequestOptions): Promise<{ kycStatus: string; rejectionReason?: string; payoutEnabled: boolean }> {
        return this.get<{ kycStatus: string; rejectionReason?: string; payoutEnabled: boolean }>('/kyc-status', options);
    }

    static create(serviceOptions: BaseServiceOptions) {
        return new AuthService(serviceOptions);
    }
}

export const authService: IAuthService = new AuthService();
