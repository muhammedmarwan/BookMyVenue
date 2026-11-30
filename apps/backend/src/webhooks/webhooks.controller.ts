import { Controller, Post, Req, Headers, UnauthorizedException, Inject } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { PAYMENT_GATEWAY_TOKEN } from '../payment/interfaces/payment-gateway.interface';
import type { IPaymentGateway } from '../payment/interfaces/payment-gateway.interface';

@SkipThrottle()
@Controller('webhooks')
export class WebhooksController {
  constructor(
    @Inject(PAYMENT_GATEWAY_TOKEN) private readonly paymentGateway: IPaymentGateway,
  ) {}

  @Post('payments')
  async handlePaymentWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    const rawBody = req.rawBody?.toString() ?? '';

    const isValid = this.paymentGateway.verifyWebhookSignature(rawBody, signature);
    if (!isValid) throw new UnauthorizedException('Invalid webhook signature');

    return { status: 'received' };
  }
}
