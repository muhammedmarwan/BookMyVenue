export const isClient = typeof window !== 'undefined';


/**
 * Safe getter for window object, returns undefined on server.
 */
export function getWindow(): Window | undefined {
    return isClient ? window : undefined;
}

/**
 * Safe getter for document object, returns undefined on server.
 */
export function getDocument(): Document | undefined {
    return typeof document !== 'undefined' ? document : undefined;
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));