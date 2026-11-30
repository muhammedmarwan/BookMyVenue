'use client'

import { useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Shield, Sparkles, Check } from 'lucide-react'

export default function DigiLockerPortalPage({
    searchParams,
}: {
    searchParams: Promise<{ requestId?: string; state?: string }>
}) {
    const params = use(searchParams)
    const router = useRouter()
    
    const requestId = params.requestId || ''
    const state = params.state || ''

    const [loginMethod, setLoginMethod] = useState<'aadhaar' | 'mobile'>('aadhaar')
    const [inputValue, setInputValue] = useState('')
    const [otpSent, setOtpSent] = useState(false)
    const [otpCode, setOtpCode] = useState('')
    const [signedIn, setSignedIn] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [consentChecked, setConsentChecked] = useState(true)

    const handleSendOtp = (e: React.FormEvent) => {
        e.preventDefault()
        if (loginMethod === 'aadhaar' && inputValue.length !== 12) {
            toast.error('Aadhaar number must be exactly 12 digits')
            return
        }
        if (loginMethod === 'mobile' && inputValue.length !== 10) {
            toast.error('Mobile number must be exactly 10 digits')
            return
        }
        setOtpSent(true)
        toast.success(`OTP sent to linked mobile number ending in ${inputValue.slice(-4)}`)
    }

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault()
        if (otpCode !== '123456') {
            toast.error('Invalid OTP. Use the sandbox code: 123456')
            return
        }
        setSignedIn(true)
        toast.success('Successfully authenticated with UIDAI registry')
    }

    const handleAllow = () => {
        if (!consentChecked) {
            toast.error('You must consent to proceed with verification')
            return
        }
        setIsSubmitting(true)
        toast.info('Generating authorization grant...')
        setTimeout(() => {
            router.push(`/onboarding/callback?code=MOCK_AUTH_CODE_${Math.random().toString(36).substring(7)}&state=${state}&requestId=${requestId}`)
        }, 1000)
    }

    const handleDeny = () => {
        router.push('/onboarding?error=consent_denied')
    }

    return (
        <div className="min-h-screen bg-background flex flex-col justify-between">
            {/* Header */}
            <header className="bg-card/90 backdrop-blur-md border-b border-border/80 py-3.5 px-6 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-accent font-extrabold text-sm shadow-sm border border-accent/30">
                        DL
                    </div>
                    <div>
                        <h1 className="font-extrabold text-sm tracking-tight text-foreground">DigiLocker Verification Portal</h1>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Government of India • Ministry of Electronics & IT</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="text-[10px] uppercase font-bold tracking-wider bg-accent/15 text-accent px-3 py-1 rounded-full border border-accent/30">
                        Secure e-KYC Gateway
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4 md:p-8">
                <div className="w-full max-w-md bg-card border border-border/90 rounded-3xl shadow-xl p-6 md:p-8 space-y-6">
                    {/* Security Badge */}
                    <div className="flex justify-center">
                        <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-accent shadow-sm">
                            <Shield className="w-6 h-6" />
                        </div>
                    </div>

                    {!signedIn ? (
                        <div className="space-y-6">
                            <div className="text-center space-y-1">
                                <h2 className="font-extrabold text-xl text-foreground">Sign In to Authenticate</h2>
                                <p className="text-xs text-muted-foreground">Verify your identity to authenticate with BookMyVenue</p>
                            </div>

                            {/* Tabs */}
                            <div className="grid grid-cols-2 p-1 bg-secondary rounded-xl">
                                <button
                                    onClick={() => { setLoginMethod('aadhaar'); setInputValue(''); setOtpSent(false); }}
                                    className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${loginMethod === 'aadhaar' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    Aadhaar Number
                                </button>
                                <button
                                    onClick={() => { setLoginMethod('mobile'); setInputValue(''); setOtpSent(false); }}
                                    className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${loginMethod === 'mobile' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    Mobile Number
                                </button>
                            </div>

                            {!otpSent ? (
                                <form onSubmit={handleSendOtp} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="idInput" className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                            {loginMethod === 'aadhaar' ? '12-Digit Aadhaar Number' : '10-Digit Mobile Number'}
                                        </Label>
                                        <Input
                                            id="idInput"
                                            value={inputValue}
                                            onChange={(e) => setInputValue(e.target.value.replace(/\D/g, ''))}
                                            maxLength={loginMethod === 'aadhaar' ? 12 : 10}
                                            placeholder={loginMethod === 'aadhaar' ? '0000 0000 0000' : '00000 00000'}
                                            className="py-5 text-base font-medium border-border/80 focus-visible:border-accent focus-visible:ring-accent/30 rounded-xl bg-background"
                                        />
                                    </div>
                                    <Button type="submit" variant="default" className="w-full py-5 rounded-xl font-bold shadow-md">
                                        Get Verification OTP
                                    </Button>
                                </form>
                            ) : (
                                <form onSubmit={handleVerifyOtp} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="otpInput" className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                            Enter 6-Digit OTP
                                        </Label>
                                        <Input
                                            id="otpInput"
                                            value={otpCode}
                                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                                            maxLength={6}
                                            placeholder="000000"
                                            className="text-center py-5 text-xl tracking-[0.8em] font-mono border-border/80 focus-visible:border-accent focus-visible:ring-accent/30 rounded-xl bg-background"
                                        />
                                        <span className="text-[10px] text-muted-foreground block text-center">
                                            Sandbox Code: <code className="font-bold text-accent bg-secondary px-1.5 py-0.5 rounded border border-border">123456</code>
                                        </span>
                                    </div>
                                    <Button type="submit" variant="gold" className="w-full py-5 rounded-xl font-bold shadow-md">
                                        Verify OTP
                                    </Button>
                                    <button
                                        type="button"
                                        onClick={() => setOtpSent(false)}
                                        className="w-full text-xs text-muted-foreground hover:text-accent text-center font-medium underline underline-offset-4 cursor-pointer"
                                    >
                                        Go Back
                                    </button>
                                </form>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                            <div className="text-center space-y-1">
                                <h2 className="font-extrabold text-xl text-foreground">Grant Access Permission</h2>
                                <p className="text-xs text-muted-foreground">BookMyVenue requests permission to verify your legal identity</p>
                            </div>

                            {/* App details card */}
                            <div className="bg-secondary/50 border border-border/80 rounded-2xl p-4 space-y-3">
                                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                    <span className="text-xs text-muted-foreground">Requestor Organization</span>
                                    <span className="text-xs font-bold text-foreground">BookMyVenue Platform</span>
                                </div>
                                <div className="space-y-2">
                                    <span className="text-xs font-bold text-muted-foreground block">Authorized Documents:</span>
                                    <div className="flex items-center gap-2 text-xs text-foreground font-medium">
                                        <Check className="w-4 h-4 text-accent stroke-[3]" />
                                        <span>Aadhaar e-KYC (Full Name, Date of Birth, Address)</span>
                                    </div>
                                </div>
                            </div>

                            {/* Consent Checkbox */}
                            <div className="flex gap-3 text-xs leading-normal">
                                <input
                                    type="checkbox"
                                    id="consent"
                                    checked={consentChecked}
                                    onChange={(e) => setConsentChecked(e.target.checked)}
                                    className="w-4 h-4 text-primary border-border rounded focus:ring-accent mt-0.5"
                                />
                                <Label htmlFor="consent" className="text-muted-foreground cursor-pointer font-medium text-xs leading-relaxed">
                                    I hereby give my consent to DigiLocker to share the digital copy of my Aadhaar Card with BookMyVenue for verified venue owner onboarding.
                                </Label>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    variant="outline"
                                    onClick={handleDeny}
                                    disabled={isSubmitting}
                                    className="py-5 border-border rounded-xl text-muted-foreground hover:text-foreground"
                                >
                                    Deny
                                </Button>
                                <Button
                                    variant="gold"
                                    onClick={handleAllow}
                                    disabled={isSubmitting}
                                    className="py-5 rounded-xl font-bold shadow-md flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                            Authorizing...
                                        </>
                                    ) : (
                                        'Allow & Share'
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="py-4 text-center border-t border-border/80 bg-card/60 text-[10px] text-muted-foreground">
                <p>Digital India Initiative • Secure Data Exchange Bridge • DigiLocker e-KYC</p>
            </footer>
        </div>
    )
}
