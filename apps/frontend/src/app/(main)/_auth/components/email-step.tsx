'use client'

import { useActionState, useEffect, useState } from 'react'
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { sendOtp } from '@/actions/auth/auth.actions'

interface EmailStepProps {
    initialEmail: string
    onSent: (email: string) => void
}

export function EmailStep({ initialEmail, onSent }: EmailStepProps) {
    const [email, setEmail] = useState(initialEmail)
    const [state, action, isPending] = useActionState(sendOtp, null)

    useEffect(() => {
        if (state?.success) {
            onSent(email)
        }
    }, [state, email, onSent])

    return (
        <>
            <DialogHeader>
                <DialogTitle>Log in or sign up</DialogTitle>
                <DialogDescription>
                    We'll send a verification code to your email.
                </DialogDescription>
            </DialogHeader>

            <form action={action} className="space-y-4">
                <Input
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                />

                {state && !state.success && (
                    <p className="text-sm text-red-500">{state.error}</p>
                )}

                <Button type="submit" className="w-full" disabled={isPending}>
                    {isPending ? 'Sending...' : 'Continue'}
                </Button>
            </form>
        </>
    )
}
