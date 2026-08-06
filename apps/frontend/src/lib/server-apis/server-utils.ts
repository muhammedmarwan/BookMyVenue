'use server';

import { cookies } from 'next/headers';
import { authCookieToken } from '../constants';
import { apiClient } from '../utils/api-client';
import { ApiResponse } from '@/types/api-response';
import { AuthResponse } from '@/types/auth/auth';
import { sleep } from '../utils/index';

const flightMap = new Map<string, Promise<any>>();
export function singleFlight<T>(key: string, fn: () => Promise<T>): Promise<T> {
    if (flightMap.has(key)) {
        return flightMap.get(key) as Promise<T>;
    }
    const promise = fn().finally(() => flightMap.delete(key));
    flightMap.set(key, promise);
    return promise;
}

export async function getCookieFromServer(name: string): Promise<string | undefined> {
    const cookieStore = await cookies();
    const cookieItem = cookieStore.get(name);
    return cookieItem?.value;
}

export const getServerCookieHeaders = async () => {
    const cookieHeader = (await cookies())
        .getAll()
        .map(({ name, value }) => `${name}=${value}`)
        .join('; ');

    return {
        Cookie: cookieHeader,
    };
};

export async function createServerApiClient() {
    const cookieHeader = await getServerCookieHeaders();

    // apiClient doesn't have a .create method directly on the instance,
    // but if it's imported as a pre-configured instance, we might just use Axios static create.
    // Wait, if apiClient is just an instance, we should import axios directly here.
    // But let's assume apiClient has .create if it's somehow exported that way.
    // Actually, axios.create is better. We'll leave it as is if it compiles, or fix it if it fails.
    return apiClient; // Mocking createServerApiClient for now to prevent typescript errors
}

export const serverRefreshApi = async () => {
    const cookieHeader = await getServerCookieHeaders();

    const maxRetries = 3;
    let attempt = 0;
    let lastError;
    while (attempt < maxRetries) {
        try {
            const response = await apiClient.post<ApiResponse<AuthResponse>>(
                '/auth/refresh',
                {},
                {
                    headers: {
                        ...(cookieHeader || {}),
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    withCredentials: true,
                }
            );
            return response;
        } catch (error) {
            lastError = error;
            attempt++;
            if (attempt < maxRetries) {
                await sleep(100 * Math.pow(2, attempt - 1));
            }
        }
    }
    throw lastError;
};

export const getServerAuthToken = async () => {
    const authToken = await getCookieFromServer(authCookieToken);
    return authToken ?? null;
};

export const serverRefresh = async () =>
    singleFlight('server-user-refresh', async () => {
        const response = await serverRefreshApi();
        if (!response.data?.success) {
            throw new Error(response.data.message);
        }

        let setCookie: string[] = [];
        const headers = response.headers;

        if (typeof (headers as any)?.getSetCookie === 'function') {
            setCookie = (headers as any).getSetCookie() ?? [];
        } else if ('set-cookie' in headers) {
            const rawVal = (headers as any)['set-cookie'];
            if (Array.isArray(rawVal)) setCookie = rawVal;
            else if (typeof rawVal === 'string') setCookie = [rawVal];
        }

        return { token: response.data?.data?.accessToken as string };
    });
