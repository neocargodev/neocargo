/**
 * Structured logger for API routes and server-side code.
 *
 * Outputs JSON logs parseable by Vercel Log Drain, Datadog, or any log aggregator.
 * When SENTRY_DSN is configured, this module also forwards exceptions to Sentry.
 *
 * Usage:
 *   import { logger } from '@/lib/logger';
 *   logger.error('Failed to verify quote', { error: err, route: '/api/quotes/[id]/verify' });
 *   logger.info('Quote verified', { quoteId: 'abc' });
 */

type LogLevel = 'info' | 'warn' | 'error';

interface LogContext {
    /** The caught error/exception, if any */
    error?: unknown;
    /** API route path */
    route?: string;
    /** Any additional metadata */
    [key: string]: unknown;
}

interface StructuredLog {
    level: LogLevel;
    message: string;
    timestamp: string;
    route?: string;
    error?: {
        name: string;
        message: string;
        stack?: string;
    };
    [key: string]: unknown;
}

function serializeError(err: unknown): { name: string; message: string; stack?: string } | undefined {
    if (!err) return undefined;
    if (err instanceof Error) {
        return { name: err.name, message: err.message, stack: err.stack };
    }
    if (typeof err === 'object' && err !== null && 'message' in err && typeof (err as { message: unknown }).message === 'string') {
        return { name: (err as { name?: string }).name || 'UnknownError', message: (err as { message: string }).message };
    }
    return { name: 'UnknownError', message: String(err) };
}

function createLog(level: LogLevel, message: string, context?: LogContext): StructuredLog {
    const { error, route, ...rest } = context ?? {};
    const log: StructuredLog = {
        level,
        message,
        timestamp: new Date().toISOString(),
        ...rest,
    };
    if (route) log.route = route;
    if (error) log.error = serializeError(error);
    return log;
}

/**
 * Optional Sentry integration hook.
 * Call `logger.setSentry(Sentry)` after importing @sentry/nextjs to enable
 * automatic exception forwarding. This avoids build errors when Sentry
 * is not yet installed.
 *
 * Example (in sentry.server.config.ts or instrumentation.ts):
 *   import * as Sentry from '@sentry/nextjs';
 *   import { logger } from '@/lib/logger';
 *   logger.setSentry(Sentry);
 */
interface SentryLike {
    captureException: (err: unknown) => void;
}

let sentryInstance: SentryLike | null = null;

function maybeSentry(err: unknown): void {
    if (sentryInstance) {
        sentryInstance.captureException(err);
    }
}

export const logger = {
    /** Register Sentry instance for automatic error forwarding */
    setSentry(sentry: SentryLike) {
        sentryInstance = sentry;
    },

    info(message: string, context?: LogContext) {
        const log = createLog('info', message, context);
        console.log(JSON.stringify(log));
    },

    warn(message: string, context?: LogContext) {
        const log = createLog('warn', message, context);
        console.warn(JSON.stringify(log));
    },

    error(message: string, context?: LogContext) {
        const log = createLog('error', message, context);
        console.error(JSON.stringify(log));

        // Forward to Sentry if registered
        if (context?.error) {
            maybeSentry(context.error);
        }
    },
};
