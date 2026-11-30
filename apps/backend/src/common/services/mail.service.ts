import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    console.log(this.configService.get<string>('SMTP_USER'), "\n", this.configService.get<string>('SMTP_PASS'))
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: this.configService.get<number>('SMTP_PORT') == 465,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendOtpEmail(email: string, otp: string): Promise<void> {
    const fromAddress = this.configService.get<string>('MAIL_FROM');
    console.log('DEBUG fromAddress:', JSON.stringify(fromAddress));
    try {
      await this.transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: 'Your verification code',
        html: this.buildOtpTemplate(otp),
      });
      this.logger.log(`OTP email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send OTP email to ${email}`, error);
      throw error;
    }
  }

  async sendWelcomeEmail(email: string, firstName: string, lastName: string): Promise<void> {
    const fromAddress = this.configService.get<string>('MAIL_FROM');

    try {
      await this.transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: 'Welcome!',
        html: `<p>Hi ${firstName} ${lastName}, welcome aboard! Your account is now verified.</p>`,
      });
      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${email}`, error);
    }
  }

  async sendOwnerActivatedEmail(email: string): Promise<void> {
    const fromAddress = this.configService.get<string>('MAIL_FROM');
    try {
      await this.transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: 'KYC Account Activated!',
        html: `<p>Your merchant account KYC has been approved and activated! You can now access your owner dashboard and enable payouts.</p>`,
      });
      this.logger.log(`Owner activated email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send owner activated email to ${email}`, error);
    }
  }

  async sendKycClarificationEmail(email: string, reason: string): Promise<void> {
    const fromAddress = this.configService.get<string>('MAIL_FROM');
    try {
      await this.transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: 'KYC Needs Clarification',
        html: `<p>Your merchant account KYC needs clarification:</p><blockquote style="background: #f4f4f4; padding: 10px;">${reason}</blockquote><p>Please update and resubmit your details.</p>`,
      });
      this.logger.log(`KYC clarification email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send KYC clarification email to ${email}`, error);
    }
  }

  async sendKycRejectedEmail(email: string, reason: string): Promise<void> {
    const fromAddress = this.configService.get<string>('MAIL_FROM');
    try {
      await this.transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: 'KYC Application Rejected',
        html: `<p>Your merchant account KYC was rejected:</p><blockquote style="background: #f4f4f4; padding: 10px;">${reason}</blockquote><p>Please contact support if you believe this is an error.</p>`,
      });
      this.logger.log(`KYC rejected email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send KYC rejected email to ${email}`, error);
    }
  }

  private buildOtpTemplate(otp: string): string {
    return `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Verify your email</h2>
        <p>Use the code below to verify your account. This code expires in 10 minutes.</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 16px; background: #f4f4f4; text-align: center; border-radius: 8px;">
          ${otp}
        </div>
        <p style="color: #888; font-size: 12px; margin-top: 16px;">
          If you didn't request this code, you can safely ignore this email.
        </p>
      </div>
    `;
  }
}
