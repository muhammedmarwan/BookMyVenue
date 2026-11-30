'use server'

import { cookies } from 'next/headers'
import { serverAuthService } from '@/service/server-service.client'
import { ActionResult } from '@/types/action-result'
import { OrganizerOnboardingData } from '@/app/(owner)/onboarding/_components/organizer-onboarding-wizard'
import { businessDetailsSchema } from '@/lib/validations/owner'

import { startDigiLockerAction } from '@/actions/auth/auth.actions'

const DRAFT_COOKIE_NAME = 'owner_onboarding_draft'

export async function saveOnboardingDraft(
    data: Partial<OrganizerOnboardingData>
): Promise<ActionResult<Partial<OrganizerOnboardingData>>> {
    try {
        const cookieStore = await cookies()

        cookieStore.set(DRAFT_COOKIE_NAME, JSON.stringify(data), {
            maxAge: 30 * 24 * 60 * 60,
            path: '/',
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        })
        return { success: true, data }
    } catch (error) {
        console.error('Failed to save onboarding draft:', error)
        return { success: false, error: 'Failed to save draft details.' }
    }
}

export async function getOnboardingDraft(): Promise<ActionResult<Partial<OrganizerOnboardingData>>> {
    try {
        const cookieStore = await cookies()
        const draftCookie = cookieStore.get(DRAFT_COOKIE_NAME)
        if (!draftCookie?.value) {
            return { success: true, data: {} }
        }
        const data = JSON.parse(draftCookie.value) as Partial<OrganizerOnboardingData>
        return { success: true, data }
    } catch (error) {
        console.error('Failed to get onboarding draft:', error)
        return { success: false, error: 'Failed to retrieve draft details.' }
    }
}

export async function submitOnboarding(
    data: OrganizerOnboardingData
): Promise<ActionResult<{ ownerProfile: any; message: string }>> {
    const parsedBusiness = businessDetailsSchema.safeParse({
        businessName: data.businessName,
        businessType: data.businessType,
        panNumber: data.panNumber,
        hasGstin: data.hasGstin,
        gstin: data.gstin,
    })

    if (!parsedBusiness.success) {
        return {
            success: false,
            error: parsedBusiness.error.issues[0].message,
            fieldErrors: parsedBusiness.error.flatten().fieldErrors,
        }
    }

    const kycResult = await getKycStatusAction()
    const currentKycStatus = kycResult.success && kycResult.data ? kycResult.data.kycStatus : null

    if (currentKycStatus !== 'KYC_VERIFIED' && currentKycStatus !== 'ACTIVATED') {
        return {
            success: false,
            error: 'Please complete DigiLocker verification first.',
        }
    }

    try {
        const cookieStore = await cookies()
        cookieStore.delete(DRAFT_COOKIE_NAME)
    } catch (e) {
        console.error('Failed to delete draft cookie:', e)
    }

    return {
        success: true,
        data: {
            ownerProfile: {
                businessName: data.businessName,
                kycStatus: currentKycStatus,
            },
            message: 'Onboarding completed: Business registered and identity verified.',
        },
    }
}

export async function initiateDigiLockerAction(): Promise<ActionResult<{ redirectUrl: string }>> {
    try {
        const startRes = await startDigiLockerAction()
        if (!startRes.success) {
            return {
                success: false,
                error: startRes.error,
            }
        }
        if (!startRes.data?.url) {
            return {
                success: false,
                error: 'Failed to initiate identity verification: No redirect URL received.',
            }
        }
        return {
            success: true,
            data: {
                redirectUrl: startRes.data.url,
            },
        }
    } catch (error: any) {
        console.error('Failed to initiate DigiLocker request:', error)
        return {
            success: false,
            error: error?.message || 'Failed to initiate identity verification. Please try again.',
        }
    }
}

export async function getKycStatusAction(): Promise<ActionResult<{ kycStatus: string; rejectionReason?: string; payoutEnabled: boolean }>> {
    try {
        const res = await serverAuthService.getKycStatus()
        return { success: true, data: res }
    } catch (error: any) {
        const isNotFound = error?.status === 404 || error?.response?.status === 404 || error?.statusCode === 404
        if (isNotFound) {
            return { success: true, data: { kycStatus: 'NOT_STARTED', payoutEnabled: false } }
        }
        console.error('Failed to get KYC status:', error)
        return {
            success: false,
            error: error?.response?.data?.message || error?.message || 'Failed to retrieve KYC status.',
        }
    }
}

export async function upgradeOwnerAction(data: {
    businessName: string
    businessType: string
    panNumber: string
    gstin?: string
}): Promise<ActionResult<{ ownerProfile: any; message: string }>> {
    try {
        const res = await serverAuthService.upgradeOwner(data)
        console.log("upgrade owner profile res", res)
        return { success: true, data: res }
    } catch (error) {
        console.error('Failed to upgrade owner business details:', error)
        return { success: false, error: 'Failed to save business details.' }
    }
}
