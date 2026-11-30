import { CheckCircle2, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface DigiLockerBadgeProps {
  verified?: boolean
  className?: string
  showText?: boolean
}

export function DigiLockerBadge({
  verified = false,
  className,
  showText = true,
}: DigiLockerBadgeProps) {
  if (verified) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold',
          'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
          className
        )}
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        {showText && <span>DigiLocker Verified</span>}
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold',
        'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
        className
      )}
    >
      <ShieldAlert className="w-3.5 h-3.5" />
      {showText && <span>Verification Pending</span>}
    </span>
  )
}
