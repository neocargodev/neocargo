/**
 * Validated environment variables (server-only — NEVER import from 'use client' files).
 * Re-exports public vars from env.ts for convenience.
 */

export { getSupabaseUrl, getSupabaseAnonKey } from './env';

function requireServerEnv(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error(
            `[ENV] Variable de entorno de servidor "${key}" es requerida pero no está definida. ` +
            `Verifica tu archivo .env.local o las variables de Vercel.`
        );
    }
    return value;
}

export function getSupabaseServiceRoleKey(): string {
    return requireServerEnv('SUPABASE_SERVICE_ROLE_KEY');
}

export function getSentryDsn(): string {
    return requireServerEnv('SENTRY_DSN');
}

// Optional: Upstash Redis (required after SEC-02 rate limit migration)
export const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL ?? '';
export const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? '';

// Optional: Sentry (required after OPS-02 observability setup)
export const SENTRY_DSN = process.env.SENTRY_DSN ?? '';
