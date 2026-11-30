// lib/validations/auth.ts
import { z } from 'zod'

export const emailSchema = z.object({
    email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
})

export const otpSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    otp: z.string().length(6, 'Code must be 6 digits').regex(/^\d+$/, 'Code must be numeric'),
})




export const completeProfileSchema = z.object({
    email: z.string().email('Enter a valid email'),
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().min(1, 'Last name is required'),
    dob: z
        .string()
        .min(1, 'Date of birth is required')
        .refine((val) => !Number.isNaN(Date.parse(val)), 'Enter a valid date')
        .refine((val) => {
            const age = getAge(new Date(val))
            return age >= 18
        }, 'You must be at least 18 years old'),
    phone: z
        .string()
        .trim()
        .min(1, 'Phone number is required')
        .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number (e.g. +919876543210)'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[a-z]/, 'Password must contain a lowercase letter')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/[0-9]/, 'Password must contain a number'),
})

function getAge(dob: Date): number {
    const diff = Date.now() - dob.getTime()
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))
}