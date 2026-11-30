'use client'

import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useModal } from '@/hooks/use-modal'
import { useRouter } from 'next/navigation'
import { EmailStep } from './email-step'
import { OtpStep } from './otp-step'
import { ProfileStep } from './profile-step'
import type { Step } from '@/types'
import { Sparkles } from 'lucide-react'

export default function AuthModal() {
  const { activeModal, closeModal } = useModal()
  const router = useRouter()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')

  const isOpen = activeModal === 'login'

  function resetAndClose() {
    setStep('email')
    setEmail('')
    closeModal()
  }

  function goToDashboard() {
    resetAndClose()
    router.push('/')
    router.refresh()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <DialogContent className="sm:max-w-sm max-h-[85vh] overflow-y-auto rounded-3xl border-border p-6 shadow-2xl">
        <div className="flex justify-center items-center gap-2 pb-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-accent shadow-xs">
            <Sparkles className="w-3.5 h-3.5 fill-accent" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-foreground">
            book<span className="text-accent">my</span>venue
          </span>
        </div>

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