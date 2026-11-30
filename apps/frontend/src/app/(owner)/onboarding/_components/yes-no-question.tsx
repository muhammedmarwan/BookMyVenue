'use client'

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

interface YesNoQuestionProps {
    id: string
    question: string
    value: 'yes' | 'no' | '' | undefined
    onChange: (value: 'yes' | 'no') => void
}

export function YesNoQuestion({
    id,
    question,
    value,
    onChange,
}: YesNoQuestionProps) {
    const questionId = `${id}-question-label`

    return (
        <div className="space-y-3">
            <p id={questionId} className="text-sm font-semibold text-foreground">
                {question}
            </p>

            <RadioGroup
                value={value ?? ''}
                onValueChange={(v) => onChange(v as 'yes' | 'no')}
                className="flex gap-8"
                aria-labelledby={questionId}
            >
                <div className="flex items-center gap-2.5">
                    <RadioGroupItem value="yes" id={`${id}-yes`} className="border-border text-accent focus:ring-accent" />
                    <Label htmlFor={`${id}-yes`} className="font-medium text-sm text-foreground cursor-pointer">
                        Yes
                    </Label>
                </div>
                <div className="flex items-center gap-2.5">
                    <RadioGroupItem value="no" id={`${id}-no`} className="border-border text-accent focus:ring-accent" />
                    <Label htmlFor={`${id}-no`} className="font-medium text-sm text-foreground cursor-pointer">
                        No
                    </Label>
                </div>
            </RadioGroup>
        </div>
    )
}
