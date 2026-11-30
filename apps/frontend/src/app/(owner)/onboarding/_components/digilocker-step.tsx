'use client'

import { useState } from 'react'
import { Shield, Sparkles, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { initiateDigiLockerAction } from '@/actions/owner/owner.actions'
import { useAuthStore } from '@/state/auth/provider'

interface DigiLockerStepProps {
    kycStatus?: string
    kycResult?: string
    onBack: () => void
    onProceed: () => void
}

type KycState = 'idle' | 'redirecting' | 'success' | 'failed'

export function DigiLockerStep({
    kycStatus,
    kycResult,
    onBack,
    onProceed,
}: DigiLockerStepProps) {
    const user = useAuthStore((state) => state.user)

    const isVerified = kycStatus === 'KYC_VERIFIED' || kycStatus === 'ACTIVATED'
    const isFailed = kycResult === 'failed'

    const [kycState, setKycState] = useState<KycState>(
        isVerified ? 'success' : isFailed ? 'failed' : 'idle'
    )
    const [statusText, setStatusText] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>(
        isFailed ? 'DigiLocker identity verification failed or was cancelled. Please try again.' : ''
    )

    const handleStartVerification = async () => {
        setKycState('redirecting')
        setStatusText('Connecting to DigiLocker Secure Bridge...')
        setErrorMessage('')

        const res = await initiateDigiLockerAction()
        if (res.success) {
            setStatusText('Redirecting to DigiLocker Official Portal...')
            window.location.href = res.data.redirectUrl
        } else {
            setErrorMessage(res.error || 'Failed to initiate DigiLocker session. Please try again.')
            setKycState('failed')
        }
    }

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border/70">
                <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-accent shadow-sm">
                    <Shield className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                        DigiLocker Identity Verification
                        <span className="text-[10px] uppercase font-bold tracking-wider bg-accent/15 text-accent border border-accent/25 px-2 py-0.5 rounded-full">
                            Govt. of India e-KYC
                        </span>
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Verify your official government identity documents through secure digital exchange
                    </p>
                </div>
            </div>

            {/* State: Idle — Ready to redirect */}
            {kycState === 'idle' && (
                <div className="space-y-6">
                    <div className="bg-secondary/60 border border-border/80 rounded-2xl p-5 space-y-3 text-xs text-foreground/80">
                        <div className="flex items-start gap-3">
                            <Sparkles className="w-5 h-5 shrink-0 text-accent mt-0.5" />
                            <div className="space-y-1">
                                <span className="font-bold block text-foreground text-sm">
                                    Direct Government Authorization
                                </span>
                                <p className="leading-relaxed">
                                    You will be redirected to DigiLocker&apos;s official portal to sign in with your mobile number or Aadhaar and approve consent.
                                    No raw Aadhaar numbers or physical documents are collected or stored on our servers, ensuring complete privacy and regulatory compliance.
                                </p>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-border/60 text-[11px] text-muted-foreground flex items-center gap-2">
                            <Shield className="w-4 h-4 text-accent shrink-0" />
                            <span>Powered by DigiLocker Public OAuth2 & UIDAI Certified Framework</span>
                        </div>
                    </div>

                    <div className="flex justify-between items-center pt-6 border-t border-border/80 mt-6">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onBack}
                            className="rounded-xl px-5 text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1.5" />
                            <span>Back</span>
                        </Button>

                        <Button
                            type="button"
                            onClick={handleStartVerification}
                            variant="gold"
                            className="rounded-xl px-7 py-6 font-bold shadow-md text-sm"
                        >
                            <Shield className="w-4 h-4 mr-2" />
                            <span>Verify with DigiLocker</span>
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                </div>
            )}

            {/* State: Redirecting */}
            {kycState === 'redirecting' && (
                <div className="flex flex-col items-center justify-center py-12 space-y-6">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                        <div className="absolute inset-0 border-4 border-secondary rounded-full" />
                        <div className="absolute inset-0 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                        <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-center space-y-1">
                        <h4 className="font-bold text-foreground">Securing Identity Bridge</h4>
                        <p className="text-xs text-accent font-semibold animate-pulse">{statusText}</p>
                        <p className="text-[11px] text-muted-foreground pt-1">
                            Please wait while we redirect you to the official DigiLocker portal.
                        </p>
                    </div>
                </div>
            )}

            {/* State: Verification Success */}
            {kycState === 'success' && (
                <div className="flex flex-col items-center justify-center py-6 text-center space-y-6">
                    <div className="w-16 h-16 bg-accent/15 text-accent border border-accent/30 rounded-2xl flex items-center justify-center shadow-lg">
                        <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="font-extrabold text-xl text-foreground">KYC Identity Verified!</h4>
                        <p className="text-xs text-muted-foreground">
                            Your DigiLocker integration successfully authenticated your legal identity.
                        </p>
                    </div>

                    {/* Summary Card */}
                    <div className="w-full max-w-sm bg-secondary/50 border border-border/80 rounded-2xl p-4 text-left text-xs space-y-2.5">
                        <div className="flex justify-between border-b border-border/60 pb-2">
                            <span className="text-muted-foreground">Status</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                                KYC_VERIFIED
                            </span>
                        </div>
                        <div className="flex justify-between border-b border-border/60 pb-2">
                            <span className="text-muted-foreground">Provider</span>
                            <span className="font-bold text-foreground">DigiLocker (Govt. of India)</span>
                        </div>
                        {user?.email && (
                            <div className="flex justify-between border-b border-border/60 pb-2">
                                <span className="text-muted-foreground">Account</span>
                                <span className="font-mono text-foreground">{user.email}</span>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Encryption</span>
                            <span className="font-mono text-muted-foreground">TLS-1.3 S256 PKCE</span>
                        </div>
                    </div>

                    <div className="w-full pt-4 border-t border-border/80 flex justify-end">
                        <Button
                            onClick={onProceed}
                            variant="gold"
                            className="rounded-xl px-8 py-6 font-bold shadow-md"
                        >
                            <span>Complete Onboarding</span>
                            <ArrowRight className="w-4 h-4 ml-1.5" />
                        </Button>
                    </div>
                </div>
            )}

            {/* State: Verification Failed */}
            {kycState === 'failed' && (
                <div className="flex flex-col items-center justify-center py-6 text-center space-y-6">
                    <div className="w-16 h-16 bg-destructive/10 text-destructive border border-destructive/20 rounded-2xl flex items-center justify-center shadow-lg">
                        <AlertCircle className="w-8 h-8 stroke-[2]" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="font-bold text-lg text-foreground">Verification Failed</h4>
                        <p className="text-xs text-destructive font-medium px-4">{errorMessage}</p>
                    </div>

                    <div className="w-full pt-4 border-t border-border/80 flex justify-between">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onBack}
                            className="rounded-xl px-5 text-muted-foreground"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1.5" />
                            <span>Back</span>
                        </Button>
                        <Button
                            onClick={handleStartVerification}
                            variant="default"
                            className="rounded-xl px-7 font-semibold"
                        >
                            Retry Verification
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
