import { Module } from '@nestjs/common';
import { HashService } from './utils/hash.utils';
import { OtpService } from './utils/otp.utils';
import { MailService } from './services/mail.service';

@Module({
    providers: [HashService, OtpService, MailService],
    exports: [HashService, OtpService, MailService],
})
export class CommonModule { }