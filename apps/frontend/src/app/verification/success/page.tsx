'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, ShieldCheck, ArrowRight, Loader2, AlertCircle } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getCurrentUser } from '@/actions/auth/auth.actions'
import { useAuthStore } from '@/state/auth/provider'
import { VerifyWithDigiLocker } from '@/components/auth/verify-with-digilocker'
import type { AuthUser } from '@/types/auth/auth'

export default function VerificationSuccessPage() {
  const setUser = useAuthStore((state) => state.setUser)
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [isVerifiedOnServer, setIsVerifiedOnServer] = useState(false)

  useEffect(() => {
    async function verifyAndSync() {
      try {
        const res = await getCurrentUser()
        if (res.success && res.data) {
          setCurrentUser(res.data)
          setUser(res.data)
          setIsVerifiedOnServer(Boolean(res.data.digilockerVerified))
        } else {
          setIsVerifiedOnServer(false)
        }
      } catch (err) {
        console.error('Failed to sync user verification status:', err)
        setIsVerifiedOnServer(false)
      } finally {
        setLoading(false)
      }
    }

    verifyAndSync()
  }, [setUser])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-card border border-border/80 shadow-xl rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto text-accent">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Confirming Identity with DigiLocker</h2>
          <p className="text-xs text-muted-foreground">
            Synchronizing your official verification status with the secure government registry...
          </p>
        </div>
      </div>
    )
  }

  // Guard: If the backend flag is not verified (someone navigated here directly)
  if (!isVerifiedOnServer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-card border border-border/80 shadow-xl rounded-3xl p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-foreground">Verification Not Confirmed</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We could not confirm an active DigiLocker verification record for your account on the server.
              Please initiate the official DigiLocker flow to complete your identity check.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <VerifyWithDigiLocker className="w-full py-6 rounded-xl font-bold" />
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'w-full py-6 rounded-xl flex items-center justify-center'
              )}
            >
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Verified successfully
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-lg bg-card border border-border/90 shadow-2xl rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col items-center justify-center py-4 text-center space-y-4">
          <div className="w-20 h-20 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-3xl flex items-center justify-center shadow-xl">
            <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent/15 text-accent border border-accent/25">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Govt. of India e-KYC Verified</span>
            </div>
            <h1 className="font-extrabold text-2xl text-foreground">Identity Verified!</h1>
            <p className="text-xs text-muted-foreground max-w-sm">
              Your identity has been authenticated via DigiLocker. You can now continue with full verified privileges.
            </p>
          </div>

          {/* Account Profile Summary */}
          {currentUser && (
            <div className="w-full bg-secondary/50 border border-border/80 rounded-2xl p-4 text-left text-xs space-y-2.5">
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Account Name</span>
                <span className="font-bold text-foreground">
                  {currentUser.firstName} {currentUser.lastName}
                </span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Registered Email</span>
                <span className="font-mono text-foreground">{currentUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">DigiLocker Status</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">VERIFIED</span>
              </div>
            </div>
          )}

          <div className="w-full pt-4 space-y-3">
            <Link
              href="/onboarding"
              className={cn(
                buttonVariants({ variant: 'gold' }),
                'w-full py-6 rounded-xl font-bold shadow-md flex items-center justify-center gap-2'
              )}
            >
              <span>Continue Onboarding</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                'w-full py-4 rounded-xl text-muted-foreground flex items-center justify-center'
              )}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
