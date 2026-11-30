import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';
import {
  IPaymentGateway,
  CreateVendorAccountInput,
  CreateVendorAccountResult,
  NormalizedWebhookEvent,
} from '../interfaces/payment-gateway.interface';

@Injectable()
export class RazorpayAdapter implements IPaymentGateway {
  private readonly logger = new Logger(RazorpayAdapter.name);
  private readonly client: Razorpay;

  constructor(private readonly configService: ConfigService) {
    this.client = new Razorpay({
      key_id: this.configService.get<string>('RAZORPAY_KEY_ID'),
      key_secret: this.configService.get<string>('RAZORPAY_KEY_SECRET'),
    });
  }

  async createVendorAccount(input: CreateVendorAccountInput): Promise<CreateVendorAccountResult> {
    try {
      const account = await this.client.accounts.create({
        email: input.email,
        phone: input.phone,
        legal_business_name: input.businessName,
        business_type: input.businessType,
        contact_name: input.businessName,
        profile: {
          category: 'others',
          subcategory: 'others',
          addresses: {
            registered: {
              street1: 'NA',
              street2: 'NA',
              city: 'NA',
              state: 'NA',
              postal_code: '000000',
              country: 'IN',
            },
          },
        },
        legal_info: { pan: input.panNumber },
      });

      return { accountId: account.id };
    } catch (error: any) {
      this.logger.error('Failed to create Razorpay linked account', error);
      let details = 'Unknown error';
      try {
        details = JSON.stringify(error);
      } catch (e) {
        details = error?.message || String(error);
      }
      throw new InternalServerErrorException(`Vendor account creation failed: ${details}`);
    }
  }

  async updateVendorAccount(accountId: string, updates: Partial<CreateVendorAccountInput>): Promise<void> {
    try {
      await this.client.accounts.edit(accountId, {
        legal_business_name: updates.businessName,
        legal_info: updates.panNumber ? { pan: updates.panNumber } : undefined,
      });
    } catch (error) {
      this.logger.error(`Failed to update Razorpay account ${accountId}`, error);
      throw new InternalServerErrorException('Vendor account update failed');
    }
  }

  async addBankAccount(
    accountId: string,
    input: { accountNumber: string; ifscCode: string; beneficiaryName: string }
  ): Promise<void> {
    try {
      const keyId = this.configService.get<string>('RAZORPAY_KEY_ID');
      const keySecret = this.configService.get<string>('RAZORPAY_KEY_SECRET');
      const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');

      const url = `https://api.razorpay.com/v2/accounts/${accountId}/products`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
        },
        body: JSON.stringify({
          product_name: 'route',
          tnc_accepted: true,
          settlements: {
            account_number: input.accountNumber,
            ifsc_code: input.ifscCode,
            beneficiary_name: input.beneficiaryName,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Razorpay product configuration failed with status ${response.status}: ${errorText}`);
        throw new InternalServerErrorException(`Razorpay product configuration failed: ${response.statusText}`);
      }
    } catch (error) {
      this.logger.error(`Failed to add bank account to Razorpay account ${accountId}`, error);
      throw error instanceof InternalServerErrorException
        ? error
        : new InternalServerErrorException('Failed to add bank account to payment gateway');
    }
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    if (!signature) return false;

    const secret = this.configService.get<string>('RAZORPAY_WEBHOOK_SECRET');
    if (!secret) {
      this.logger.error('RAZORPAY_WEBHOOK_SECRET is not configured');
      return false;
    }
    const expectedSignature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    try {
      return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature));
    } catch {
      return false; // mismatched lengths, etc — treat as invalid, don't crash
    }
  }

  normalizeWebhookEvent(payload: any): NormalizedWebhookEvent {
    const accountId: string | null = payload.payload?.account?.entity?.id ?? null;
    const eventId: string = payload.event_id ?? `${payload.event}-${payload.created_at}`;

    const typeMap: Record<string, NormalizedWebhookEvent['type']> = {
      'account.instantly_activated': 'account.instantly_activated',
      'account.activated_kyc_pending': 'account.activated_kyc_pending',
    };

    const type = typeMap[payload.event] ?? 'unknown';

    return { type, accountId, eventId, rawPayload: payload };
  }
}
