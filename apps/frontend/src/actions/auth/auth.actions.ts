'use server'

import { cookies } from 'next/headers'
import { authService } from '@/service/auth/auth.service'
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