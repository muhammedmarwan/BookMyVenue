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
            <DialogHeader className="text-center">
                <DialogTitle className="text-xl font-bold text-foreground">Welcome to BookMyVenue</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                    Enter your email to sign in or create a luxury venue account.
                </DialogDescription>
            </DialogHeader>

            <form action={action} className="space-y-4 mt-2">
                <div className="space-y-1.5">
                    <Input
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoFocus
                        className="h-11 rounded-xl bg-background border-border/80 focus-visible:border-accent focus-visible:ring-accent/30 text-sm"
                    />
                </div>

                {state && !state.success && (
                    <p className="text-xs text-destructive font-medium text-center">{state.error}</p>
                )}

                <Button type="submit" variant="default" className="w-full h-11 rounded-xl font-bold shadow-md" disabled={isPending}>
                    {isPending ? 'Sending Verification Code...' : 'Continue with Email'}
                </Button>
            </form>
        </>
    )
}
