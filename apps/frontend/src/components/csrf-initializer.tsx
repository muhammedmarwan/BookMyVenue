// components/csrf-initializer.tsx
'use client'

import { useEffect } from 'react'
import { fetchCsrfToken } from '@/service/base-service/csrf'

export default function CsrfInitializer() {
    useEffect(() => {
        console.log("monted...")
        fetchCsrfToken() // fire-and-forget — caches the token in-memory (_csrfToken) for later use
    }, [])

    return null // renders nothing — purely a side-effect component
}