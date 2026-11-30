import { ZodError } from 'zod'
import { AppError } from '@/lib/errors/app-error'
import { ActionResult } from '@/types/action-result'

/**
 * Wraps unpredictable promises into a predictable Result object (Railway Oriented Programming).
 */
export const safeAsync = async <T,>(
    promise: Promise<T>
): Promise<{ success: true; data: T } | { success: false; error: unknown }> => {
    try {
        const data = await promise
        return { success: true, data }
    } catch (error) {
        return { success: false, error }
    }
}

/**
 * Standardizes Zod validation errors for Server Actions.
 */
export const formatZodError = (error: ZodError): ActionResult<never> => ({
    success: false,
    error: error.issues[0].message,
    fieldErrors: error.flatten().fieldErrors,
})

/**
 * Standardizes App errors and logs them with context.
 */
export const formatAppError = (
    err: unknown,
    defaultMsg: string,
    context: string
): ActionResult<never> => {
    console.error(`[${context}] failed:`, err)
    return {
        success: false,
        error: err instanceof AppError ? err.message : defaultMsg,
    }
}