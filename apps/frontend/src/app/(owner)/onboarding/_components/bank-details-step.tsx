'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from '@/components/ui/select'
import { bankDetailsSchema } from '@/lib/validations/owner'
import * as z from 'zod'

const ACCOUNT_TYPES = ['Savings', 'Current']
const BANKS = [
    'State Bank of India',
    'HDFC Bank',
    'ICICI Bank',
    'Axis Bank',
    'Kotak Mahindra Bank',
    'Punjab National Bank',
]

export type BankDetails = z.infer<typeof bankDetailsSchema>

interface BankDetailsStepProps {
    defaultValues: BankDetails
    onBack: (currentData: BankDetails) => void
    onSaveDraft: (data: BankDetails) => void
    onProceed: (data: BankDetails) => void
}

export function BankDetailsStep({
    defaultValues,
    onBack,
    onSaveDraft,
    onProceed,
}: BankDetailsStepProps) {
    const {
        register,
        handleSubmit,
        control,
        getValues,
        formState: { errors, isValid },
    } = useForm<BankDetails>({
        resolver: zodResolver(bankDetailsSchema),
        defaultValues,
        mode: 'onChange',
    })

    const onSubmit = (data: BankDetails) => {
        onProceed(data)
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 animate-in fade-in-50 duration-300">
            {/* Card 1: Beneficiary Account Details */}
            <div className="bg-secondary/40 border border-border/80 rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-foreground tracking-wide uppercase">
                            Beneficiary Account Profile
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">The legal name and account type of the venue payout recipient.</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-full">
                        Required
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <Label htmlFor="beneficiaryName" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                            Beneficiary Name
                        </Label>
                        <Input
                            id="beneficiaryName"
                            placeholder="Enter legal beneficiary name"
                            className="bg-background rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30"
                            {...register('beneficiaryName')}
                        />
                        {errors.beneficiaryName && (
                            <p className="text-xs text-destructive font-medium">{errors.beneficiaryName.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="accountType" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                            Account Type
                        </Label>
                        <Controller<BankDetails, 'accountType'>
                            control={control}
                            name="accountType"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger id="accountType" className="bg-background rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30">
                                        <SelectValue placeholder="Select account type" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-border">
                                        {ACCOUNT_TYPES.map((type) => (
                                            <SelectItem key={type} value={type} className="rounded-lg">
                                                {type}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        {errors.accountType && (
                            <p className="text-xs text-destructive font-medium">{errors.accountType.message}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Card 2: Banking & Settlement Credentials */}
            <div className="bg-secondary/40 border border-border/80 rounded-2xl p-5 md:p-6 space-y-5">
                <div>
                    <h3 className="text-sm font-bold text-foreground tracking-wide uppercase">
                        Settlement Bank Account
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Routing credentials where your customer booking payouts will be wired.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="space-y-2 col-span-1 md:col-span-1">
                        <Label htmlFor="bankName" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                            Bank Name
                        </Label>
                        <Controller<BankDetails, 'bankName'>
                            control={control}
                            name="bankName"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger id="bankName" className="bg-background rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30">
                                        <SelectValue placeholder="Select bank" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-border">
                                        {BANKS.map((bank) => (
                                            <SelectItem key={bank} value={bank} className="rounded-lg">
                                                {bank}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        {errors.bankName && (
                            <p className="text-xs text-destructive font-medium">{errors.bankName.message}</p>
                        )}
                    </div>

                    <div className="space-y-2 col-span-1 md:col-span-1">
                        <Label htmlFor="accountNumber" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                            Account Number
                        </Label>
                        <Input
                            id="accountNumber"
                            placeholder="Enter account number"
                            maxLength={18}
                            className="bg-background font-mono text-sm tracking-wider rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30"
                            {...register('accountNumber')}
                        />
                        {errors.accountNumber && (
                            <p className="text-xs text-destructive font-medium">{errors.accountNumber.message}</p>
                        )}
                    </div>

                    <div className="space-y-2 col-span-1 md:col-span-1">
                        <Label htmlFor="ifsc" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                            IFSC Code
                        </Label>
                        <Input
                            id="ifsc"
                            placeholder="e.g. SBIN0000123"
                            maxLength={11}
                            className="bg-background uppercase placeholder:normal-case font-mono tracking-widest text-sm rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30"
                            {...register('ifsc')}
                        />
                        {errors.ifsc && (
                            <p className="text-xs text-destructive font-medium">{errors.ifsc.message}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-border/80">
                <Button
                    type="button"
                    variant="ghost"
                    className="h-10 px-5 text-muted-foreground hover:text-foreground rounded-xl"
                    onClick={() => onBack(getValues())}
                >
                    Back
                </Button>

                <div className="flex gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10 px-5 rounded-xl border-border text-foreground hover:bg-secondary"
                        onClick={() => onSaveDraft(getValues())}
                    >
                        Save Draft
                    </Button>
                    <Button
                        type="submit"
                        disabled={!isValid}
                        variant="gold"
                        className="h-10 px-7 font-bold shadow-md"
                    >
                        Complete Onboarding
                    </Button>
                </div>
            </div>
        </form>
    )
}