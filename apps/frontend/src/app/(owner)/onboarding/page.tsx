import { getOnboardingDraft, getKycStatusAction } from '@/actions/owner/owner.actions'
import { GeneralInformationClient } from './client-page'
import { getServerAuthState } from '@/state/auth/get-server-state'

export default async function GeneralInformationPage({
    searchParams,
}: {
    searchParams: Promise<{ kyc?: string }>
}) {
    const resolvedParams = await searchParams
    const kycResult = resolvedParams?.kyc

    const res = await getOnboardingDraft()
    const initialData = res.success && res.data ? res.data : {}

    const statusRes = await getKycStatusAction()
    let kycStatus = statusRes.success && statusRes.data ? statusRes.data.kycStatus : 'NOT_STARTED'

    const authState = await getServerAuthState()
    if (authState.user?.digilockerVerified) {
        kycStatus = 'KYC_VERIFIED'
    }

    return (
        <GeneralInformationClient
            initialData={initialData}
            kycStatus={kycStatus}
            kycResult={kycResult}
        />
    )
}
