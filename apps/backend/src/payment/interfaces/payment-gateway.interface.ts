export const PAYMENT_GATEWAY_TOKEN = 'PAYMENT_GATEWAY_TOKEN';

export interface CreateVendorAccountInput {
  email: string;
  phone: string;
  businessName: string;
  businessType: string;
  panNumber: string;
}

export interface CreateVendorAccountResult {
  accountId: string;
}

export type NormalizedEventType =
  | 'account.instantly_activated'
  | 'account.activated_kyc_pending'
  | 'unknown';

export interface NormalizedWebhookEvent {
  type: NormalizedEventType;
  accountId: string | null;
  eventId: string;
  reason?: string;
  rawPayload: any;
}

export interface IPaymentGateway {
  createVendorAccount(input: CreateVendorAccountInput): Promise<CreateVendorAccountResult>;
  updateVendorAccount(accountId: string, updates: Partial<CreateVendorAccountInput>): Promise<void>;
  addBankAccount(
    accountId: string,
    input: { accountNumber: string; ifscCode: string; beneficiaryName: string }
  ): Promise<void>;
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
  normalizeWebhookEvent(payload: any): NormalizedWebhookEvent;
}
