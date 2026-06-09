import { logger } from '@/lib/logger';
import type { SupabaseClient } from '@supabase/supabase-js';

interface ActivityLogEntry {
    quoteId: string;
    action: 'opened' | 'verified' | 'accepted' | 'rejected';
    ipAddress: string;
    userAgent: string;
    metadata?: Record<string, unknown>;
}

/**
 * Inserts an activity log entry for a quote.
 * Uses service role client to bypass RLS.
 * Errors are logged but not thrown (non-critical).
 */
export async function logActivity(
    supabase: SupabaseClient,
    entry: ActivityLogEntry
): Promise<void> {
    const { error } = await supabase.from('activity_log').insert({
        quote_id: entry.quoteId,
        action: entry.action,
        ip_address: entry.ipAddress,
        user_agent: entry.userAgent,
        metadata: entry.metadata ?? {},
    });

    if (error) {
        logger.error('Failed to insert activity log', {
            error,
            quoteId: entry.quoteId,
            action: entry.action,
        });
    }
}
