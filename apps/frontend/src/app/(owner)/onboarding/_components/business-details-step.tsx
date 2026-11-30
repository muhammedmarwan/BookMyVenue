'use client'

import { Info, Sparkles } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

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
import { YesNoQuestion } from './yes-no-question'
import { businessDetailsSchema } from '@/lib/validations/owner'

const BUSINESS_TYPES = [
    { label: 'Individual / Freelancer', value: 'individual' },
    { label: 'Proprietorship', value: 'proprietorship' },
    { label: 'Partnership', value: 'partnership' },
    { label: 'Private Limited', value: 'private_limited' },
    { label: 'Public Limited', value: 'public_limited' },
    { label: 'LLP', value: 'llp' },
]

export type BusinessDetails = z.infer<typeof businessDetailsSchema>

interface BusinessDetailsStepProps {
    defaultValues: BusinessDetails
    onSaveDraft: (data: BusinessDetails) => void
    onNext: (data: BusinessDetails) => void
}

export function BusinessDetailsStep({
    defaultValues,
    onSaveDraft,
    onNext,
}: BusinessDetailsStepProps) {
    const {
        register,
        handleSubmit,
        control,
        watch,
        getValues,
        formState: { errors, isValid },
    } = useForm<BusinessDetails>({
        resolver: zodResolver(businessDetailsSchema),
        defaultValues,
        mode: 'onChange',
    })

    const hasGstin = watch('hasGstin')

    const onSubmit = (data: BusinessDetails) => {
        const finalData = {
            ...data,
            gstin: data.hasGstin === 'no' ? '' : data.gstin,
        }
        onNext(finalData)
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 animate-in fade-in-50 duration-300">
            {/* Card 1: Business Identity */}
            <div className="bg-secondary/40 border border-border/80 rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-foreground tracking-wide uppercase flex items-center gap-1.5">
                            Business Entity Structure
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">Specify your registered company name and entity structure.</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-full">
                        Required
                    </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <Label htmlFor="businessName" className="flex items-center gap-1.5 font-semibold text-xs text-foreground uppercase tracking-wider">
                            Legal Business Name
                            <Info className="h-3.5 w-3.5 text-muted-foreground" />
                        </Label>
                        <Input
                            id="businessName"
                            placeholder="As registered on PAN"
                            className="bg-background rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30"
                            {...register('businessName')}
                        />
                        {errors.businessName && (
                            <p className="text-xs text-destructive font-medium">{errors.businessName.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="businessType" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                            Business Type
                        </Label>
                        <Controller<BusinessDetails, 'businessType'>
                            control={control}
                            name="businessType"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger id="businessType" className="bg-background rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30">
                                        <SelectValue placeholder="Select business type" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-border">
                                        {BUSINESS_TYPES.map((type) => (
                                            <SelectItem key={type.value} value={type.value} className="rounded-lg">
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        {errors.businessType && (
                            <p className="text-xs text-destructive font-medium">{errors.businessType.message}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Card 2: Legal & Tax Registration */}
            <div className="bg-secondary/40 border border-border/80 rounded-2xl p-5 md:p-6 space-y-5">
                <div>
                    <h3 className="text-sm font-bold text-foreground tracking-wide uppercase">
                        Tax & Merchant Credentials
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Provide tax registration and PAN details for automated venue payouts.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <Label htmlFor="panNumber" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                            PAN Card Number
                        </Label>
                        <Input
                            id="panNumber"
                            placeholder="Enter 10-digit PAN"
                            maxLength={10}
                            className="bg-background uppercase placeholder:normal-case font-mono tracking-widest text-sm rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30"
                            {...register('panNumber')}
                        />
                        {errors.panNumber && (
                            <p className="text-xs text-destructive font-medium">{errors.panNumber.message}</p>
                        )}
                    </div>
                </div>

                <div className="pt-4 border-t border-border/60 space-y-4">
                    <Controller<BusinessDetails, 'hasGstin'>
                        control={control}
                        name="hasGstin"
                        render={({ field }) => (
                            <YesNoQuestion
                                id="gstin-radio"
                                question="Do you have a registered GSTIN for this venue?"
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />
                    {errors.hasGstin && (
                        <p className="text-xs text-destructive font-medium">{errors.hasGstin.message}</p>
                    )}

                    {hasGstin === 'yes' && (
                        <div className="space-y-2 max-w-sm animate-in fade-in slide-in-from-top-2 duration-200">
                            <Label htmlFor="gstin" className="font-semibold text-xs text-foreground uppercase tracking-wider">
                                GSTIN Number
                            </Label>
                            <Input
                                id="gstin"
                                placeholder="Enter 15-digit GSTIN"
                                maxLength={15}
                                className="bg-background uppercase placeholder:normal-case font-mono tracking-widest text-sm rounded-xl border-border/80 focus-visible:border-accent focus-visible:ring-accent/30"
                                {...register('gstin')}
                            />
                            {errors.gstin && (
                                <p className="text-xs text-destructive font-medium">{errors.gstin.message}</p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-border/80">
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
                    variant="default"
                    className="h-10 px-6 font-bold shadow-md"
                >
                    Next: Identity Verification
                </Button>
            </div>
        </form>
    )
}