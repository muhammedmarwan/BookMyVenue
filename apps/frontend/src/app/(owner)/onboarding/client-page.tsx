'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { BenefitsPanel } from './_components/BenefitsPanel'
import { OrganizerOnboardingData, OrganizerOnboardingWizard } from './_components/organizer-onboarding-wizard'
import { saveOnboardingDraft, submitOnboarding } from '@/actions/owner/owner.actions'

interface Props {
    initialData: Partial<OrganizerOnboardingData>
    kycStatus: string
    kycResult?: string
}

export function GeneralInformationClient({ initialData, kycStatus, kycResult }: Props) {
    const router = useRouter()
    const [isSaving, setIsSaving] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSaveDraft(data: Partial<OrganizerOnboardingData>) {
        setIsSaving(true)
        const res = await saveOnboardingDraft(data)
        setIsSaving(false)
        
        if (res.success) {
            toast.success('Progress saved as draft')
        } else {
            toast.error(res.error || 'Failed to save draft')
        }
    }

    async function handleProceed(data: OrganizerOnboardingData) {
        setIsSubmitting(true)
        const res = await submitOnboarding(data)
        setIsSubmitting(false)
        
        if (res.success) {
            toast.success(res.data?.message || 'Onboarding application submitted successfully!')
            router.push('/')
        } else {
            toast.error(res.error || 'Failed to submit onboarding details')
        }
    }

    return (
        <div className="min-h-screen max-h-screen grid grid-cols-1 lg:grid-cols-2">
            <div className="flex items-center bg-background">
                <BenefitsPanel />
            </div>

            <div className="flex items-center justify-center bg-muted px-8 py-16 overflow-y-auto relative">
                <div className="w-full">
                    <OrganizerOnboardingWizard
                        initialValues={initialData}
                        kycStatus={kycStatus}
                        kycResult={kycResult}
                        onSaveDraft={handleSaveDraft}
                        onProceed={handleProceed}
                    />
                    
                    {(isSaving || isSubmitting) && (
                        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 rounded-xl">
                            <div className="bg-white rounded-lg p-6 shadow-xl flex items-center gap-4">
                                <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
                                <span className="font-semibold text-gray-700">
                                    {isSaving ? 'Saving draft...' : 'Submitting application...'}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
