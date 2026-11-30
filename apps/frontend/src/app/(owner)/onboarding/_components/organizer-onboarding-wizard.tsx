'use client'

import { useState } from 'react'
import { Stepper, type StepConfig } from './stepper-indicator'
import { BusinessDetailsStep, type BusinessDetails } from './business-details-step'
import { DigiLockerStep } from './digilocker-step'
import { upgradeOwnerAction } from '@/actions/owner/owner.actions'
import { toast } from 'sonner'

export type OrganizerOnboardingData = BusinessDetails

export function OrganizerOnboardingWizard({
    initialValues,
    kycStatus,
    kycResult,
    onSaveDraft,
    onProceed,
}: {
    initialValues?: Partial<OrganizerOnboardingData>
    kycStatus?: string
    kycResult?: string
    onSaveDraft: (data: Partial<OrganizerOnboardingData>) => void
    onProceed: (data: OrganizerOnboardingData) => void
}) {
    const getInitialStep = () => {
        if (kycStatus === 'PENDING' || kycStatus === 'KYC_VERIFIED' || kycStatus === 'ACTIVATED') return 2
        return 1
    }

    const [step, setStep] = useState(getInitialStep())
    const [businessData, setBusinessData] = useState<BusinessDetails>({
        businessName: initialValues?.businessName ?? '',
        businessType: initialValues?.businessType ?? '',
        panNumber: initialValues?.panNumber ?? '',
        hasGstin: initialValues?.hasGstin ?? undefined as any,
        gstin: initialValues?.gstin ?? '',
    })

    const stepConfig: StepConfig[] = [
        { id: 1, title: 'Business details', description: 'Legal and tax registration info' },
        { id: 2, title: 'Identity verification', description: 'Verify Aadhaar via DigiLocker' },
    ]

    const renderActiveStep = () => {
        switch (step) {
            case 1:
                return (
                    <BusinessDetailsStep
                        defaultValues={businessData}
                        onSaveDraft={(data) => {
                            setBusinessData(data)
                            onSaveDraft(data)
                        }}
                        onNext={async (validData) => {
                            setBusinessData(validData)
                            const res = await upgradeOwnerAction({
                                businessName: validData.businessName,
                                businessType: validData.businessType,
                                panNumber: validData.panNumber,
                                gstin: validData.gstin || undefined,
                            })
                            if (res.success) {
                                toast.success('Business details saved. Proceeding to identity verification.')
                                setStep(2)
                            } else {
                                toast.error(res.error || 'Failed to save business details.')
                            }
                        }}
                    />
                )
            case 2:
                return (
                    <DigiLockerStep
                        kycStatus={kycStatus}
                        kycResult={kycResult}
                        onBack={() => setStep(1)}
                        onProceed={() => onProceed(businessData)}
                    />
                )
            default:
                return null
        }
    }

    return (
        <div className="w-full max-w-4xl mx-auto px-4 py-8">
            <div className="flex flex-col items-center justify-center gap-2 mb-10">
                <span className="text-4xl font-extrabold tracking-tight">
                    book<span className="text-accent">my</span>venue
                </span>
                <p className="text-muted-foreground">Vendor Onboarding & KYC</p>
            </div>

            <Stepper steps={stepConfig} currentStep={step} goTo={setStep}>
                {renderActiveStep()}
            </Stepper>
        </div>
    )
}
