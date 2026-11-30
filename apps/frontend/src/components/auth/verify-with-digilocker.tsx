'use client'

import { useState } from 'react'
import { Shield, Loader2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { startDigiLockerAction } from '@/actions/auth/auth.actions'
import { toast } from 'sonner'

export interface VerifyWithDigiLockerProps {
  token?: string
  className?: string
  variant?: 'default' | 'gold' | 'outline' | 'secondary'
  size?: 'default' | 'sm' | 'lg'
  children?: React.ReactNode
  onLoadingChange?: (loading: boolean) => void
  onError?: (error: string) => void
}

export function VerifyWithDigiLocker({
  token,
  className,
  variant = 'gold',
  size = 'default',
  children,
  onLoadingChange,
  onError,
}: VerifyWithDigiLockerProps) {
  const [loading, setLoading] = useState(false)

  const handleStart = async () => {
    setLoading(true)
    onLoadingChange?.(true)

    try {
      let authUrl: string | undefined

      // If token is explicitly passed or stored in client
      const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('access_token') : null)

      if (activeToken) {
        const backendBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api$/, '')
        const res = await fetch(`${backendBase}/digilocker/start`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeToken}`,
            'Content-Type': 'application/json',
          },
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.message || 'Failed to initiate DigiLocker session')
        }

        const data = await res.json()
        authUrl = data.url
      } else {
        // Fallback to server action which reads httpOnly auth cookies
        const actionRes = await startDigiLockerAction()
        if (!actionRes.success) {
          throw new Error(actionRes.error || 'Failed to start DigiLocker verification')
        }
        authUrl = actionRes.data?.url
      }

      if (authUrl) {
        toast.info('Redirecting to DigiLocker...')
        window.location.href = authUrl // Leaves your app, DigiLocker takes over
      } else {
        throw new Error('Did not receive verification URL')
      }
    } catch (err: any) {
      console.error('DigiLocker start failed:', err)
      const msg = err.message || 'Could not start DigiLocker verification. Please try again.'
      toast.error(msg)
      onError?.(msg)
      setLoading(false)
      onLoadingChange?.(false)
    }
  }

  return (
    <Button
      onClick={handleStart}
      disabled={loading}
      variant={variant}
      size={size}
      className={className}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span>Redirecting…</span>
        </>
      ) : (
        children || (
          <>
            <Shield className="w-4 h-4 mr-2" />
            <span>Verify with DigiLocker</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </>
        )
      )}
    </Button>
  )
}
