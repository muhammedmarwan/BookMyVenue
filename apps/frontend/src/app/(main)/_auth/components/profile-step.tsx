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
                className="text-muted-foreground hover:text-foreground -ml-1 mb-1 w-fit cursor-pointer"
            >
                <ArrowLeft className="h-5 w-5" />
            </button>

            <DialogHeader className="text-left">
                <DialogTitle className="text-xl font-bold text-foreground">Create Your Luxury Account</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">Required for reserving venues and listing spaces.</DialogDescription>
            </DialogHeader>

            <form action={profileAction} className="space-y-4 mt-3">
                <input type="hidden" name="email" value={email} />

                <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground uppercase tracking-wider">Legal Name</Label>
                    <div className="rounded-xl border border-border/80 overflow-hidden bg-background divide-y divide-border/60">
                        <Input
                            name="firstName"
                            placeholder="First name"
                            required
                            autoFocus
                            className="rounded-none border-0 focus-visible:ring-0 focus-visible:border-0 h-10 text-sm"
                        />
                        <Input
                            name="lastName"
                            placeholder="Last name"
                            required
                            className="rounded-none border-0 focus-visible:ring-0 focus-visible:border-0 h-10 text-sm"
                        />
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                        Ensure this matches your official government ID for seamless e-KYC verification.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <Label htmlFor="dob" className="text-xs font-bold text-foreground uppercase tracking-wider">
                            Date of Birth
                        </Label>
                        <Input
                            id="dob"
                            name="dob"
                            type="date"
                            required
                            max={new Date().toISOString().split('T')[0]}
                            className="h-10 rounded-xl bg-background border-border/80 focus-visible:border-accent text-xs"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="phone" className="text-xs font-bold text-foreground uppercase tracking-wider">
                            Mobile
                        </Label>
                        <Input
                            id="phone"
                            name="phone"
                            type="tel"
                            placeholder="+91 9876543210"
                            required
                            className="h-10 rounded-xl bg-background border-border/80 focus-visible:border-accent text-xs"
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-xs font-bold text-foreground uppercase tracking-wider">
                        Set Password
                    </Label>
                    <div className="relative">
                        <Input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="At least 8 characters"
                            required
                            minLength={8}
                            className="pr-16 h-10 rounded-xl bg-background border-border/80 focus-visible:border-accent text-xs"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {profileState && !profileState.success && (
                    <p className="text-xs text-destructive font-medium">{profileState.error}</p>
                )}

                <Button
                    type="submit"
                    variant="gold"
                    className="w-full h-11 rounded-xl font-bold shadow-md mt-2"
                    disabled={isCompleting}
                >
                    {isCompleting ? 'Finalizing Profile...' : 'Agree & Create Account'}
                </Button>
            </form>
        </>
    )
}