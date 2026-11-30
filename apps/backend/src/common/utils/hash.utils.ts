// common/utils/hash.service.ts
import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class HashService {
    private readonly saltRounds = 10;

    async hashValue(value: string): Promise<string> {
        return bcrypt.hash(value, this.saltRounds);
    }

    async compareHash(value: string, hash: string): Promise<boolean> {
        return bcrypt.compare(value, hash);
    }
}