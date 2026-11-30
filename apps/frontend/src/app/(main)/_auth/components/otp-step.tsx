'use client'

import { useActionState, useEffect, useState } from 'react'
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { verifyOtp } from '@/actions/auth/auth.actions'

export function OtpStep({
    email,
    onVerified,
    onBack,
}: {
    email: string
    onVerified: (isNewUser: boolean) => void
    onBack: () => void
}) {
    const [otp, setOtp] = useState('')
    const [verifyState, verifyAction, isVerifying] = useActionState(verifyOtp, null)

    useEffect(() => {
        if (verifyState?.success) {
            onVerified(verifyState.data.isNewUser)
        }
    }, [verifyState])

    return (
        <>
            <DialogHeader className="text-center">
                <DialogTitle className="text-xl font-bold text-foreground">Enter Verification Code</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                    We sent a 6-digit passcode to <span className="font-semibold text-foreground">{email}</span>
                </DialogDescription>
            </DialogHeader>

            <form action={verifyAction} className="space-y-5 mt-2">
                <input type="hidden" name="email" value={email} />
                <input type="hidden" name="otp" value={otp} />

                <div className="flex justify-center py-2">
                    <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                        <InputOTPGroup className="gap-2">
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                                <InputOTPSlot
                                    key={i}
                                    index={i}
                                    className="w-11 h-12 rounded-xl text-lg font-bold font-mono border-border/80 bg-secondary/40 focus:border-accent focus:ring-accent/30"
                                />
                            ))}
                        </InputOTPGroup>
                    </InputOTP>
                </div>

                {verifyState && !verifyState.success && (
                    <p className="text-xs text-destructive text-center font-medium">{verifyState.error}</p>
                )}

                <Button
                    type="submit"
                    variant="gold"
                    className="w-full h-11 rounded-xl font-bold shadow-md"
                    disabled={isVerifying || otp.length < 6}
                >
                    {isVerifying ? 'Authenticating...' : 'Verify Code'}
                </Button>

                <button
                    type="button"
                    onClick={onBack}
                    className="text-xs text-muted-foreground hover:text-accent font-semibold w-full text-center cursor-pointer transition-colors"
                >
                    ← Use a different email
                </button>
            </form>
        </>
    )
}