import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class OtpService {
    generate(length = 6): string {
        const min = Math.pow(10, length - 1);
        const max = Math.pow(10, length) - 1;
        return crypto.randomInt(min, max + 1).toString();
    }

    getExpiry(minutes = 10): Date {
        return new Date(Date.now() + minutes * 60 * 1000);
    }

    isExpired(expiry: Date | null): boolean {
        if (!expiry) return true;
        return expiry < new Date();
    }
}