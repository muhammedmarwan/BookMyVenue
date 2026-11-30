import * as z from 'zod'

export const bankDetailsSchema = z.object({
    beneficiaryName: z.string().min(2, 'Beneficiary name must be at least 2 characters'),
    accountType: z.string().min(1, 'Please select an account type'),
    bankName: z.string().min(1, 'Please select a bank'),
    accountNumber: z
        .string()
        .regex(/^\d{9,18}$/, 'Account number must be 9-18 digits'),
    ifsc: z
        .string()
        .toUpperCase()
        .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC format (e.g., SBIN0001234)'),
})


export const businessDetailsSchema = z.object({
    businessName: z.string().min(2, 'Business name must be at least 2 characters'),
    businessType: z.string().min(1, 'Please select a business type'),
    panNumber: z
        .string()
        .toUpperCase()
        .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format (e.g., ABCDE1234F)'),
    hasGstin: z.enum(['yes', 'no'], { message: 'Please select an option' }),
    gstin: z.string().toUpperCase().optional(),
}).refine(
    (data) => {
        if (data.hasGstin === 'yes') {
            return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(data.gstin || '')
        }
        return true
    },
    {
        message: 'Invalid GSTIN format',
        path: ['gstin'], 
    }
)

export const aadhaarKycSchema = z.object({
    aadhaarNumber: z
        .string()
        .regex(/^\d{12}$/, 'Aadhaar number must be exactly 12 digits'),
})
