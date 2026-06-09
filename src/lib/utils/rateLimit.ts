/**
 * @deprecated Use `@/lib/rateLimit` instead. This in-memory rate limiter is kept
 * as a fallback until Upstash Redis is configured and verified in staging.
 * See SEC-02 in plan.md for migration details.
 *
 * Simple in-memory rate limiter for API routes.
 * In production, replace with Redis-based solution for multi-instance deployments.
 */

interface RateLimitEntry {
    count: number;
    resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Cleanup stale entries every 5 minutes.
// NOTE: In serverless environments (Vercel/Lambda), this interval is naturally
// cleaned when the process exits. In long-running processes, import cleanup() to stop it.
const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
        if (entry.resetAt < now) store.delete(key);
    }
}, 5 * 60 * 1000);

interface RateLimitOptions {
    /** Maximum number of requests allowed in the window */
    limit: number;
    /** Time window in seconds */
    windowSeconds: number;
}

interface RateLimitResult {
    success: boolean;
    remaining: number;
    resetAt: number;
}

export function rateLimit(key: string, options: RateLimitOptions): RateLimitResult {
    const now = Date.now();
    const windowMs = options.windowSeconds * 1000;

    const existing = store.get(key);

    if (!existing || existing.resetAt < now) {
        // New window
        const entry: RateLimitEntry = { count: 1, resetAt: now + windowMs };
        store.set(key, entry);
        return { success: true, remaining: options.limit - 1, resetAt: entry.resetAt };
    }

    if (existing.count >= options.limit) {
        return { success: false, remaining: 0, resetAt: existing.resetAt };
    }

    existing.count++;
    return { success: true, remaining: options.limit - existing.count, resetAt: existing.resetAt };
}

/**
 * Extract client IP from request headers.
 */
export function getClientIp(request: Request): string {
    return (
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        request.headers.get('x-real-ip') ||
        'unknown'
    );
}

/** Stop the stale entry cleanup interval (useful for tests and long-running processes). */
export function cleanup(): void {
    clearInterval(cleanupInterval);
}