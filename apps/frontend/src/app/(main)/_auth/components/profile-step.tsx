'use client'

import { useActionState, useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { completeProfile } from '@/actions/auth/auth.actions'

export function ProfileStep({
    email,
    onComplete,
    onBack,
}: {
    email: string
    onComplete: () => void
    onBack: () => void
}) {
    const [profileState, profileAction, isCompleting] = useActionState(completeProfile, null)
    const [showPassword, setShowPassword] = useState(false)

    useEffect(() => {
        if (profileState?.success) onComplete()
    }, [profileState])

    return (
        <>
            <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                className="text-muted-foreground hover:text-foreground -ml-1 mb-2 w-fit"
            >
                <ArrowLeft className="h-5 w-5" />
            </button>

            <DialogHeader className="text-left">
                <DialogTitle className="text-2xl font-bold">Let&apos;s create your account</DialogTitle>
                <DialogDescription>This information is required to book or host.</DialogDescription>
            </DialogHeader>

            <form action={profileAction} className="space-y-6 mt-2">
                <input type="hidden" name="email" value={email} />

                <div className="space-y-2">
                    <Label className="text-base font-semibold">Legal name</Label>
                    <div className="rounded-md border overflow-hidden">
                        <Input
                            name="firstName"
                            placeholder="First name"
                            required
                            autoFocus
                            className="rounded-none border-0 border-b focus-visible:ring-0 focus-visible:border-b-2"
                        />
                        <Input
                            name="lastName"
                            placeholder="Last name"
                            required
                            className="rounded-none border-0 focus-visible:ring-0"
                        />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Make sure it matches the name on your government ID. If you go by another name, you
                        can{' '}
                        <button type="button" className="underline font-medium text-foreground">
                            add a preferred first name
                        </button>
                        .
                    </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="dob" className="text-base font-semibold">
                        Date of birth
                    </Label>
                    <Input id="dob" name="dob" type="date" required max={new Date().toISOString().split('T')[0]} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password" className="text-base font-semibold">
                        Password
                    </Label>
                    <div className="relative">
                        <Input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Password"
                            required
                            minLength={8}
                            className="pr-16"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium underline"
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {profileState && !profileState.success && (
                    <p className="text-sm text-red-500">{profileState.error}</p>
                )}

                <p className="text-xs text-muted-foreground">
                    We&apos;ll send you promotions, deals, and marketing updates. You can opt out any time in
                    your account settings.
                </p>

                <Button type="submit" className="w-full" disabled={isCompleting}>
                    {isCompleting ? 'Finishing up...' : 'Agree and continue'}
                </Button>
            </form>
        </>
    )
}