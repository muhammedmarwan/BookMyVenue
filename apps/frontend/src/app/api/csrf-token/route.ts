import { NextResponse } from 'next/server';
import { config } from '@/lib/config';

export async function GET() {
  try {
    // Ask NestJS to issue a token — it'll come back with a Set-Cookie header
    const res = await fetch(`${config.apiUrl}/auth/csrf`, {
      credentials: 'include',
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch CSRF token from backend' },
        { status: res.status }
      );
    }

    const data = await res.json();

    const response = NextResponse.json({ csrfToken: data.csrfToken });

    // Forward NestJS's Set-Cookie onto Next.js's own response
    const setCookie = res.headers.getSetCookie?.() ?? [];
    setCookie.forEach((cookie) => response.headers.append('Set-Cookie', cookie));

    return response;
  } catch (error) {
    console.error('Error fetching CSRF token:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
