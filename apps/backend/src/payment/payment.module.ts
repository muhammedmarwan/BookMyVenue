// src/payment/payment.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PAYMENT_GATEWAY_TOKEN } from './interfaces/payment-gateway.interface';
import { RazorpayAdapter } from './adapters/razorpay.adapter';

@Module({
  imports: [ConfigModule],
  providers: [
    RazorpayAdapter,
    // StripeAdapter,  ← add later when you actually build it; keep commented until then
    {
      provide: PAYMENT_GATEWAY_TOKEN,
      useFactory: (configService: ConfigService, razorpay: RazorpayAdapter) => {
        const provider = configService.get<string>('PAYMENT_PROVIDER', 'razorpay');
        if (provider === 'razorpay') return razorpay;
        throw new Error(`Unsupported PAYMENT_PROVIDER: ${provider}`);
      },
      inject: [ConfigService, RazorpayAdapter],
    },
  ],
  exports: [PAYMENT_GATEWAY_TOKEN],
})
export class PaymentModule { }
