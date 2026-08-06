'use client'

import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useModal } from '@/hooks/use-modal'
import { useRouter } from 'next/navigation'
import { EmailStep } from './email-step'
import { OtpStep } from './otp-step'
import { ProfileStep } from './profile-step'
import type { Step } from '@/types'
import { useAuthStore } from '@/state/auth/provider'

export default function AuthModal() {
  const { activeModal, closeModal } = useModal()
  const router = useRouter()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')

  const isOpen = activeModal === 'login'

  const setUser = useAuthStore((state) => state.setUser);

  function resetAndClose() {
    setStep('email')
    setEmail('')
    closeModal()
  }

  function goToDashboard() {
    // setUser(true);
    resetAndClose()
    router.push('/')
    router.refresh()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <DialogContent className="sm:max-w-sm max-h-[85vh] overflow-y-auto">
        <div className="flex justify-center pb-2">
          <span className="text-xl font-extrabold tracking-tight text-foreground">
            book<span className="text-accent">my</span>venue
          </span>
        </div>

        {/* key={step} ensures each step mounts fresh — no stale
            useActionState/error carried over from a previous step
            or a previous attempt at the same step. */}
        {step === 'email' && (
          <EmailStep
            key="email"
            initialEmail={email}
            onSent={(sentEmail) => {
              setEmail(sentEmail)
              setStep('otp')
            }}
          />
        )}

        {step === 'otp' && (
          <OtpStep
            key="otp"
            email={email}
            onVerified={(isNewUser) => (isNewUser ? setStep('profile') : goToDashboard())}
            onBack={() => setStep('email')}
          />
        )}

        {step === 'profile' && (
          <ProfileStep
            key="profile"
            email={email}
            onComplete={goToDashboard}
            onBack={() => setStep('otp')}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}