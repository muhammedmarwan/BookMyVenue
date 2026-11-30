import { Building2, Sparkles, TrendingUp, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

const BENEFITS = [
    {
        icon: Building2,
        title: 'Showcase Exclusive Spaces',
        description: 'List luxury banquets, private lawns, heritage villas, and wedding estates to premium event planners.',
    },
    {
        icon: Sparkles,
        title: 'Instant Booking & Inquiries',
        description: 'Receive verified customer leads, high-value inquiries, and direct booking reservations seamlessly.',
    },
    {
        icon: TrendingUp,
        title: 'Real-Time Revenue Analytics',
        description: 'Monitor daily booking volume, upcoming calendar schedules, and payout settlements in real time.',
    },
    {
        icon: ShieldCheck,
        title: 'Verified Partner Trust',
        description: 'Instant DigiLocker e-KYC validation unlocks instant trust badges and verified host status.',
    },
] as const

function BenefitIcon({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 border border-accent/30 text-accent shadow-xs">
            {children}
        </div>
    )
}

export function BenefitsPanel() {
    return (
        <div className="max-w-lg mx-auto py-16 px-8 space-y-12">
            <div>
                <span className="text-xs uppercase font-bold tracking-widest text-accent mb-2 block">
                    Venue Host Program
                </span>
                <h1 className="text-3xl lg:text-4xl font-extrabold leading-tight text-foreground tracking-tight">
                    Partner with India&apos;s Premier Luxury Venue Network
                </h1>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    Join an elite circle of five-star banquet halls, heritage palaces, and luxury event spaces hosting unforgettable celebrations.
                </p>
                <div className="w-16 h-0.5 bg-accent/60 mt-6 rounded-full" />
            </div>

            <div className="space-y-8">
                {BENEFITS.map(({ icon: Icon, title, description }) => (
                    <div key={title} className="flex items-start gap-4 group">
                        <BenefitIcon>
                            <Icon className="h-5 w-5 text-accent group-hover:scale-110 transition-transform duration-200" strokeWidth={2} />
                        </BenefitIcon>
                        <div>
                            <h3 className="text-base font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                                {title}
                            </h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                {description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}