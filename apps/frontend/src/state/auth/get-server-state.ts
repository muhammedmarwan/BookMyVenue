import { cookies } from 'next/headers'
import { authService } from '@/service/auth/auth.service'
import type { AuthState } from './index'
import { authCookieToken } from '@/lib/constants'

export async function getServerAuthState(): Promise<AuthState> {
    const cookieStore = await cookies()
    const accessToken = cookieStore.get(authCookieToken)?.value

    if (!accessToken) {
        return { user: null, isAuthenticated: false }
    }

    try {
        const user = await authService.getProfile({
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        })
        return { user, isAuthenticated: true }
    } catch {
        return { user: null, isAuthenticated: false }
    }
}
