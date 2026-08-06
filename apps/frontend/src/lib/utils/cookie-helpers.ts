// lib/auth/cookie-helpers.ts
import 'server-only'
import { cookies } from 'next/headers'
import { decode } from 'jsonwebtoken'
import { config } from '@/lib/config'
import { authCookieToken, authRefreshToken } from '@/lib/constants'

const TEMP_TOKEN_MAX_AGE = 5 * 60 // 5 minutes
const FALLBACK_ACCESS_MAX_AGE = 15 * 60 // used only if JWT can't be decoded
const FALLBACK_REFRESH_MAX_AGE = 7 * 24 * 60 * 60 // 7 days

interface DecodedJwt {
  exp: number
  iat: number
}

/**
 * Derives cookie expiry directly from the JWT's own exp/iat claims,
 * so the cookie never outlives (or badly underlives) the token it holds.
 * Falls back to a safe default if the token can't be decoded.
 */
function getTokenCookieOptions(token: string, fallbackMaxAge: number) {
  const payload = decode(token) as DecodedJwt | null

  const hasValidClaims =
    payload && typeof payload.exp === 'number' && typeof payload.iat === 'number'

  const maxAge = hasValidClaims ? payload.exp - payload.iat : fallbackMaxAge
  const expires = hasValidClaims ? new Date(payload.exp * 1000) : undefined

  return {
    httpOnly: true,
    secure: config.environment === 'production',
    sameSite: 'lax' as const,
    maxAge,
    expires,
    path: '/',
  }
}

export async function setAccessTokenCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set(authCookieToken, token, getTokenCookieOptions(token, FALLBACK_ACCESS_MAX_AGE))
}

export async function setRefreshTokenCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set(authRefreshToken, token, getTokenCookieOptions(token, FALLBACK_REFRESH_MAX_AGE))
}

export async function setTempTokenCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set('tempToken', token, {
    httpOnly: true,
    secure: config.environment === 'production',
    sameSite: 'lax',
    maxAge: TEMP_TOKEN_MAX_AGE,
    path: '/',
  })
}

export async function clearAuthCookies() {
  const cookieStore = await cookies()
  cookieStore.delete(authCookieToken)
  cookieStore.delete(authRefreshToken)
  cookieStore.delete('tempToken')
}