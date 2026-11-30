'use client'

import { Search, Menu, Sparkles, User } from 'lucide-react'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useModal } from '@/hooks/use-modal'
import { useAuthStore } from '@/state/auth/provider'
import { DigiLockerBadge } from '@/components/auth/digilocker-badge'

export function Navbar() {
  const { openModal } = useModal()
  const user = useAuthStore((state) => state.user)

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="flex items-center gap-6 px-6 py-3.5 max-w-[1440px] mx-auto">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-accent shadow-xs group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-4 h-4 fill-accent" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-foreground">
            book<span className="text-accent">my</span>venue
          </span>
        </Link>

        {/* Search */}
        <div className="relative flex-1 max-w-2xl hidden sm:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search luxury banquet halls, wedding villas, palaces & lawns..."
            className="pl-10 pr-4 h-10 rounded-xl bg-secondary/60 border-border/70 focus-visible:bg-background focus-visible:border-accent/80 focus-visible:ring-accent/30 text-sm transition-all"
          />
        </div>

        <div className="flex items-center gap-3 ml-auto shrink-0">
          {/* Become a host */}
          <Button
            variant="gold"
            size="sm"
            className="rounded-xl px-4 font-bold text-xs tracking-wide uppercase shadow-sm"
          >
            <Link href="/onboarding" className="flex items-center gap-1.5">
              <span>List Your Venue</span>
            </Link>
          </Button>

          {/* User / Hamburger dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-2 p-2 rounded-xl border border-border/80 bg-secondary/50 hover:bg-secondary hover:border-accent/50 text-foreground transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                aria-label="User menu"
              >
                <Menu className="h-4 w-4 text-muted-foreground" />
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <User className="h-3.5 w-3.5" />
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-1.5 rounded-2xl border-border shadow-xl">
              {!user ? (
                <>
                  <DropdownMenuItem
                    onClick={() => openModal('login')}
                    className="py-2.5 px-3 rounded-xl font-semibold text-foreground hover:bg-secondary hover:text-accent cursor-pointer"
                  >
                    Log In / Sign Up
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="py-2.5 px-3 rounded-xl font-medium text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer">
                    <Link href="/onboarding">Become a Host</Link>
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border mb-1 space-y-1.5">
                    <div>
                      Signed in as <span className="font-bold text-foreground">{user.email}</span>
                    </div>
                    <DigiLockerBadge verified={user.digilockerVerified} />
                  </div>
                  <DropdownMenuItem asChild className="py-2.5 px-3 rounded-xl font-medium text-foreground hover:bg-secondary cursor-pointer">
                    <Link href="/onboarding">Host Dashboard</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}