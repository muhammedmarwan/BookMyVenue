import { cookies } from 'next/headers'
import { ActionResult } from '@/types/action-result'
import { setAccessTokenCookie, setRefreshTokenCookie, setTempTokenCookie } from '@/lib/utils/cookie-helpers' // Your existing cookie helpers
import { VerifyApiResponse, VerifyUiState } from '@/types'



export const extractEmail = (fd: FormData) => ({
    email: fd.get('email')
})

export const extractOtp = (fd: FormData) => ({
    email: fd.get('email'),
    otp: fd.get('otp'),
})

export const extractProfile = (fd: FormData) => ({
    email: fd.get('email'),
    firstName: fd.get('firstName'),
    lastName: fd.get('lastName'),
    dob: fd.get('dob'),
    phone: fd.get('phone'),
    password: fd.get('password'),
})


export const applyVerificationCookies = async (
    res: VerifyApiResponse
): Promise<ActionResult<VerifyUiState>> => {

    if (res.requiresSignup) {
        await setTempTokenCookie('temp_session_token')

        return {
            success: true,
            data: { isNewUser: true }
        }
    }

    if ('accessToken' in res && 'user' in res) {
        await setAccessTokenCookie(res.accessToken)
        await setRefreshTokenCookie(res.refreshToken)

        return {
            success: true,
            data: { isNewUser: false, user: res.user }
        }
    }
    return {
        success: false,
        error: 'Received unexpected response format from server.'
    }
}

export const applyProfileCookies = async (res: any): Promise<void> => {
    if (res.accessToken) {
        await setAccessTokenCookie(res.accessToken)
        await setRefreshTokenCookie(res.refreshToken)
    }
    const cookieStore = await cookies()
    cookieStore.delete('tempToken')
}