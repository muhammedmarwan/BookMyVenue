'use client'

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import React from 'react'

export interface StepConfig {
  id: number
  title: string
  description: string
}

interface StepperProps {
  steps: StepConfig[]
  currentStep: number
  goTo: (step: number) => void
  children: React.ReactNode
}

export function Stepper({ steps, currentStep, goTo, children }: StepperProps) {
  const isCompleted = (stepId: number) => stepId < currentStep
  const isActive = (stepId: number) => stepId === currentStep
  const isUpcoming = (stepId: number) => stepId > currentStep

  return (
    <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl mx-auto items-stretch">
      {/* Stepper sidebar */}
      <div className="flex flex-row md:flex-col gap-3 md:gap-0 relative justify-between md:justify-start md:w-64 shrink-0">
        {steps.map((step, idx) => {
          const completed = isCompleted(step.id)
          const active = isActive(step.id)
          const upcoming = isUpcoming(step.id)
          const isLast = idx === steps.length - 1

          return (
            <div key={step.id} className="flex flex-col md:flex-row gap-3.5 flex-1 md:flex-none">
              {/* Circle + connector column */}
              <div className="flex flex-col items-center">
                {/* Circle */}
                <button
                  type="button"
                  onClick={() => goTo(step.id)}
                  disabled={upcoming}
                  aria-label={`Go to step ${step.id}: ${step.title}`}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "relative flex items-center justify-center w-10 h-10 rounded-2xl text-xs font-bold shrink-0 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    completed
                      ? "bg-primary text-accent border border-accent/40 shadow-xs cursor-pointer hover:scale-105"
                      : active
                        ? "bg-primary text-primary-foreground border-2 border-accent ring-4 ring-accent/20 cursor-default shadow-md"
                        : "bg-secondary text-muted-foreground border border-border/60 cursor-not-allowed"
                  )}
                >
                  {completed ? (
                    <Check className="w-4 h-4 text-accent stroke-[3]" />
                  ) : (
                    <span className={cn("transition-all duration-300", active ? "scale-110 text-accent font-extrabold" : "scale-100")}>
                      {step.id}
                    </span>
                  )}

                  {/* Active subtle gold pulse */}
                  {active && (
                    <span className="absolute inset-0 rounded-2xl ring-2 ring-accent/40 animate-ping pointer-events-none" />
                  )}
                </button>

                {/* Connector line */}
                {!isLast && (
                  <div className="hidden md:block relative w-0.5 flex-1 min-h-[44px] my-1.5 overflow-hidden rounded-full bg-border/80">
                    <div
                      className="absolute top-0 left-0 w-full bg-accent rounded-full transition-all duration-500 ease-in-out"
                      style={{ height: completed ? "100%" : "0%" }}
                    />
                  </div>
                )}
              </div>

              {/* Step label */}
              <div className={cn(
                "flex flex-col justify-center pb-1 transition-all duration-300 text-center md:text-left",
                !isLast ? "md:mb-8" : ""
              )}>
                <span className={cn(
                  "text-xs md:text-sm font-bold leading-tight transition-colors duration-300",
                  active
                    ? "text-foreground"
                    : completed
                      ? "text-foreground/85"
                      : "text-muted-foreground/70"
                )}>
                  {step.title}
                </span>
                <span className={cn(
                  "hidden md:inline text-[11px] mt-0.5 transition-colors duration-300",
                  active
                    ? "text-muted-foreground font-medium"
                    : "text-muted-foreground/50"
                )}>
                  {step.description}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Content panel */}
      <div className="flex-1 flex flex-col justify-between rounded-3xl bg-card border border-border/80 p-6 md:p-8 min-h-[380px] shadow-xl shadow-primary/3 animate-in fade-in-50 duration-300">
        <div>
          {/* Step badge */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-[11px] font-bold text-accent tracking-widest uppercase">
              Step {currentStep} of {steps.length}
            </span>
            <div className="flex-1 h-px bg-border/70" />
          </div>

          {/* Progress bar */}
          <div className="h-1.5 w-full rounded-full bg-secondary mb-6 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500 ease-in-out"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Form contents */}
        <div className="flex-1">
          {children}
        </div>
      </div>
    </div>
  )
}