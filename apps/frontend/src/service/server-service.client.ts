import { AuthService } from './auth/auth.service'
import { getServerAuthToken, serverRefresh, getServerCookieHeaders } from '@/lib/server-apis/server-utils'

export const serverAuthService = AuthService.create({
  getToken: getServerAuthToken,
  authRefresh: serverRefresh,
  getHeaders: getServerCookieHeaders,
  retry: 2,
})