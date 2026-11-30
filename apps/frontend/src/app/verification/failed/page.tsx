'use client'

import { use, Suspense } from 'react'
import Link from 'next/link'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { VerifyWithDigiLocker } from '@/components/auth/verify-with-digilocker'

function VerificationFailedContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = use(searchParams)
  const error = params.error || "Verification didn't complete. Please try again."

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-md bg-card border border-border/90 shadow-2xl rounded-3xl p-6 md:p-8 text-center space-y-6">
        <div className="w-20 h-20 bg-destructive/10 text-destructive border border-destructive/20 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
          <AlertCircle className="w-10 h-10 stroke-[2]" />
        </div>

        <div className="space-y-2">
          <h1 className="font-extrabold text-2xl text-foreground">Verification Failed</h1>
          <p className="text-xs text-destructive font-semibold px-4 py-2.5 bg-destructive/10 border border-destructive/20 rounded-xl break-words">
            {error}
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed px-2">
            The DigiLocker authorization was either cancelled, timed out, or encountered an issue. No changes were made to your account.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <VerifyWithDigiLocker className="w-full py-6 rounded-xl font-bold shadow-md">
            <span>Try Again with DigiLocker</span>
          </VerifyWithDigiLocker>

          <Link
            href="/onboarding"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'w-full py-6 rounded-xl flex items-center justify-center gap-2'
            )}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Onboarding</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function VerificationFailedPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-card border border-border/80 shadow-xl rounded-3xl p-8 text-center">
            <p className="text-xs text-muted-foreground">Loading verification status...</p>
          </div>
        </div>
      }
    >
      <VerificationFailedContent searchParams={searchParams} />
    </Suspense>
  )
}
