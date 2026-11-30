'use client'

import { createContext, useContext, useRef, type ReactNode } from 'react'
import { useStore } from 'zustand'
import { createAuthStore, type AuthStore, type AuthState } from './index'

type AuthStoreApi = ReturnType<typeof createAuthStore>

const AuthStoreContext = createContext<AuthStoreApi | undefined>(undefined)

export function AuthStoreProvider({
    children,
    initialState,
}: {
    children: ReactNode
    initialState?: AuthState
}) {
    const storeRef = useRef<AuthStoreApi>(undefined)
    if (!storeRef.current) {
        storeRef.current = createAuthStore(initialState)
    }

    return (
        <AuthStoreContext.Provider value={storeRef.current}>
            {children}
        </AuthStoreContext.Provider>
    )
}

export function useAuthStore<T>(selector: (store: AuthStore) => T): T {
    const context = useContext(AuthStoreContext)
    if (!context) {
        throw new Error('useAuthStore must be used within AuthStoreProvider')
    }
    return useStore(context, selector)
}
