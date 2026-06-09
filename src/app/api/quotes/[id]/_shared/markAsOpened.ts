import type { SupabaseClient } from '@supabase/supabase-js';
import { logActivity } from '@/lib/utils';

interface MarkAsOpenedParams {
    supabase: SupabaseClient;
    quoteId: string;
    clientIp: string;
    userAgent: string;
}

/**
 * Marks a quote as 'opened' and logs an activity entry.
 * Shared by the `/opened` and `/verify` routes to avoid logic divergence.
 * Throws on Supabase update errors; logActivity failures are non-critical.
 */
export async function markQuoteAsOpened({
    supabase,
    quoteId,
    clientIp,
    userAgent,
}: MarkAsOpenedParams): Promise<void> {
    const { error: updateError } = await supabase
        .from('quotes')
        .update({
            status: 'opened',
            opened_at: new Date().toISOString(),
        })
        .eq('id', quoteId);

    if (updateError) throw updateError;

    await logActivity(supabase, {
        quoteId,
        action: 'opened',
        ipAddress: clientIp,
        userAgent,
    });
}
