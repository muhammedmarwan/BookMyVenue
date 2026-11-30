import { config } from '@/lib/config';

export async function getClientAuthToken(): Promise<string | null> {
  // Try to get token from localStorage or other client-side storage
  if (typeof window !== 'undefined') {
    return localStorage.getItem('access_token');
  }
  return null;
}

export async function authRefreshToken(): Promise<{ token: string }> {
  // Make a request to the refresh endpoint to get a new token
  try {
    const url = typeof window === 'undefined'
      ? `${config.apiUrl}/auth/refresh`
      : '/api/auth/refresh';

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // credentials: 'omit' // or 'include' depending on cookie strategy
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.accessToken) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('access_token', data.accessToken);
        }
        return { token: data.accessToken };
      }
    }
    throw new Error('Refresh token missing in response');
  } catch (error) {
    console.error('Failed to refresh token', error);
    throw error;
  }
}
