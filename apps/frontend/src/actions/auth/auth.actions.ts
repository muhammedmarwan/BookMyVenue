'use server'

import { cookies } from 'next/headers'
import { authService } from '@/service/auth/auth.service'
import { authCookieToken } from '@/lib/constants'
import { emailSchema, otpSchema, completeProfileSchema } from '@/lib/validations/auth'
import { ActionResult } from '@/types/action-result'
import { safeAsync, formatZodError, formatAppError } from '@/lib/utils/action-utils'
import { applyVerificationCookies, applyProfileCookies, extractEmail, extractOtp, extractProfile } from './auth.helpers'
import { VerifyUiState, AuthUser } from '@/types'

export async function sendOtp(
    _prevState: ActionResult | null,
    formData: FormData
): Promise<ActionResult> {
    const parsed = emailSchema.safeParse(extractEmail(formData))
    if (!parsed.success) return formatZodError(parsed.error)

    const result = await safeAsync(authService.continue(parsed.data))
    if (!result.success) return formatAppError(result.error, 'Unable to send code. Please try again.', 'sendOtp')

    return { success: true, data: undefined }
}

export async function verifyOtp(
    _prevState: ActionResult<VerifyUiState> | null,
    formData: FormData
): Promise<ActionResult<VerifyUiState>> {
    const parsed = otpSchema.safeParse(extractOtp(formData))
    if (!parsed.success) return formatZodError(parsed.error)

    const result = await safeAsync(authService.verify(parsed.data))
    console.log("result verify otp", result)
    if (!result.success) return formatAppError(result.error, 'Invalid or expired code. Please try again.', 'verifyOtp')

    return applyVerificationCookies(result.data)
}

export async function completeProfile(
    _prevState: ActionResult<AuthUser> | null,
    formData: FormData
): Promise<ActionResult<AuthUser>> {
    const parsed = completeProfileSchema.safeParse(extractProfile(formData))
    if (!parsed.success) return formatZodError(parsed.error)

    const cookieStore = await cookies()
    if (!cookieStore.get('tempToken')?.value) {
        return { success: false, error: 'Your session expired. Please start again.' }
    }

    const result = await safeAsync(authService.signup(parsed.data))
    if (!result.success) return formatAppError(result.error, 'Something went wrong. Please try again.', 'completeProfile')

    await applyProfileCookies(result.data)

    if (!result.data.user) {
        return { success: false, error: 'User registration succeeded, but failed to return user profile.' }
    }

    return { success: true, data: result.data.user }
}

export async function getCurrentUser(): Promise<ActionResult<AuthUser>> {
    const cookieStore = await cookies()
    const token = cookieStore.get(authCookieToken)?.value

    if (!token) {
        return { success: false, error: 'Unauthorized' }
    }

    try {
        const user = await authService.getProfile({
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
        return { success: true, data: user }
    } catch (error) {
        console.error('Failed to fetch current user profile:', error)
        return { success: false, error: 'Failed to fetch user profile' }
    }
}

export async function startDigiLockerAction(): Promise<ActionResult<{ url: string }>> {
    const cookieStore = await cookies()
    const token = cookieStore.get(authCookieToken)?.value

    if (!token) {
        return { success: false, error: 'Authentication required to start DigiLocker verification.' }
    }

    try {
        const backendBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api$/, '')
        const allCookies = cookieStore.getAll().map((c) => `${c.name}=${c.value}`).join('; ')
        const csrfToken = cookieStore.get('_csrf')?.value

        const headers: Record<string, string> = {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        }
        if (allCookies) {
            headers['Cookie'] = allCookies
        }
        if (csrfToken) {
            headers['x-csrf-token'] = csrfToken
        }

        const res = await fetch(`${backendBase}/digilocker/start`, {
            method: 'POST',
            headers,
            cache: 'no-store',
        })

        if (!res.ok) {
            const errBody = await res.json().catch(() => ({}))
            const errorMessage =
                errBody?.error?.message ||
                errBody?.message ||
                (typeof errBody?.error === 'string' ? errBody.error : null) ||
                `Failed to start DigiLocker verification (HTTP ${res.status}).`
            return { success: false, error: errorMessage }
        }

        const data = await res.json()
        return { success: true, data: { url: data.url } }
    } catch (error: any) {
        console.error('Error starting DigiLocker:', error)
        return { success: false, error: error?.message || 'Network error starting DigiLocker verification.' }
    }
}