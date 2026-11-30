import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import type { Request, Response } from 'express';
import * as crypto from 'crypto';

export function issueCsrfToken(res: Response): string {
  const token = crypto.randomBytes(32).toString('hex');

  res.cookie('_csrf', token, {
    httpOnly: false, // readable by client-side JS
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return token;
}

export function validateCsrfToken(req: Request): boolean {
  const cookieToken = req.cookies ? req.cookies['_csrf'] : undefined;
  const headerToken = req.headers['x-csrf-token'];

  console.log('DEBUG CsrfGuard:', {
    hasCookies: Boolean(req.cookies),
    cookies: req.cookies,
    cookieToken,
    headerToken,
    match: Boolean(cookieToken) && cookieToken === headerToken,
  });

  return Boolean(cookieToken) && cookieToken === headerToken;
}

@Injectable()
export class CsrfGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method.toLowerCase();

    if (!['post', 'put', 'patch', 'delete'].includes(method)) {
      return true; // GET, HEAD, OPTIONS requests don't need CSRF protection
    }

    // Requests authenticated with Bearer tokens, DigiLocker, or auth endpoints do not require CSRF
    const authHeader = request.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return true;
    }

    const path = (request.path || request.url || '').toLowerCase();
    if (path.includes('digilocker') || path.includes('auth')) {
      return true;
    }

    if (!validateCsrfToken(request)) {
      throw new ForbiddenException({
        error: { code: 'CSRF_TOKEN_INVALID', message: 'Invalid or missing CSRF token' },
      });
    }

    return true;
  }
}
