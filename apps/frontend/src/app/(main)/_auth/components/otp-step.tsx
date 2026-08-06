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
            <DialogHeader>
                <DialogTitle>Enter code</DialogTitle>
                <DialogDescription>We sent a code to {email}</DialogDescription>
            </DialogHeader>

            <form action={verifyAction} className="space-y-4">
                <input type="hidden" name="email" value={email} />
                <input type="hidden" name="otp" value={otp} />

                <div className="flex justify-center">
                    <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                        <InputOTPGroup>
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                                <InputOTPSlot key={i} index={i} />
                            ))}
                        </InputOTPGroup>
                    </InputOTP>
                </div>

                {verifyState && !verifyState.success && (
                    <p className="text-sm text-red-500 text-center">{verifyState.error}</p>
                )}

                <Button type="submit" className="w-full" disabled={isVerifying || otp.length < 6}>
                    {isVerifying ? 'Verifying...' : 'Verify'}
                </Button>

                <button
                    type="button"
                    onClick={onBack}
                    className="text-sm text-muted-foreground hover:underline w-full text-center"
                >
                    Use a different email
                </button>
            </form>
        </>
    )
}