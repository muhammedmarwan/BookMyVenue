import { createStore } from 'zustand/vanilla'
import type { AuthUser } from '@/types/auth/auth'

export interface AuthState {
    user: AuthUser | null
    isAuthenticated: boolean
}

export interface AuthActions {
    setUser: (user: AuthUser) => void
    clearUser: () => void
}

export type AuthStore = AuthState & AuthActions

export const defaultAuthState: AuthState = {
    user: null,
    isAuthenticated: false,
}

export function createAuthStore(initState: AuthState = defaultAuthState) {
    return createStore<AuthStore>((set) => ({
        ...initState,
        setUser: (user) => set({ user, isAuthenticated: true }),
        clearUser: () => set({ user: null, isAuthenticated: false }),
    }))
}
