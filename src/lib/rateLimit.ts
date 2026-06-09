/**
 * Rate limiter with Upstash Redis backend.
 * Falls back to in-memory rate limiter when Upstash env vars are not configured.
 *
 * After configuring UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in .env.local,
 * the Redis-backed rate limiter activates automatically — no code changes needed.
 */

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { rateLimit as inMemoryRateLimit, getClientIp } from './utils/rateLimit';

// Re-export getClientIp for consumers
export { getClientIp };

// ── Upstash setup (lazy singleton) ──

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const isUpstashConfigured = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

let redis: Redis | null = null;

function getRedis(): Redis {
    if (!redis) {
        if (!UPSTASH_URL || !UPSTASH_TOKEN) {
            throw new Error('[RateLimit] Upstash vars missing despite isUpstashConfigured=true');
        }
        redis = new Redis({
            url: UPSTASH_URL,
            token: UPSTASH_TOKEN,
        });
    }
    return redis;
}

// Singleton cache keyed by "limit:windowSeconds"
const limiters = new Map<string, Ratelimit>();

function getLimiter(options: RateLimitOptions): Ratelimit {
    const key = `${options.limit}:${options.windowSeconds}`;
    let limiter = limiters.get(key);
    if (!limiter) {
        limiter = new Ratelimit({
            redis: getRedis(),
            limiter: Ratelimit.slidingWindow(options.limit, `${options.windowSeconds} s`),
            analytics: true,
            prefix: 'mac-rate-limit',
        });
        limiters.set(key, limiter);
    }
    return limiter;
}

// ── Unified interface ──

interface RateLimitOptions {
    /** Maximum number of requests allowed in the window */
    limit: number;
    /** Time window in seconds */
    windowSeconds: number;
}

interface RateLimitResult {
    success: boolean;
    remaining: number;
}

/**
 * Rate limit a key with the given options.
 * Uses Upstash Redis when configured, in-memory fallback otherwise.
 */
export async function rateLimitCheck(
    key: string,
    options: RateLimitOptions
): Promise<RateLimitResult> {
    if (isUpstashConfigured) {
        const limiter = getLimiter(options);

        const result = await limiter.limit(key);
        return { success: result.success, remaining: result.remaining };
    }

    // Fallback: in-memory (single-instance only — not distributed)
    const result = inMemoryRateLimit(key, options);
    return { success: result.success, remaining: result.remaining };
}
