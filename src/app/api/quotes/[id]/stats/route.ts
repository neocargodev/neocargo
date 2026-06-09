import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isValidUUID } from '@/lib/utils';
import { logger } from '@/lib/logger';

/**
 * GET /api/quotes/[id]/stats
 * Returns unique visitor count for a quote.
 * Requires authentication (dashboard user only).
 */
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: quoteId } = await params;

        if (!isValidUUID(quoteId)) {
            return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
        }

        const supabase = await createClient();

        // Verify authenticated user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        // Count distinct IP+UA combinations for 'opened' actions
        const { data, error } = await supabase
            .from('activity_log')
            .select('ip_address, user_agent')
            .eq('quote_id', quoteId)
            .eq('action', 'opened');

        if (error) {
            logger.error('Failed to fetch activity stats', { quoteId, error });
            return NextResponse.json({ uniqueVisitors: 0 });
        }

        // Count unique IP+UA combinations
        const uniqueSet = new Set<string>();
        for (const row of data || []) {
            uniqueSet.add(`${row.ip_address}::${row.user_agent}`);
        }

        return NextResponse.json({ uniqueVisitors: uniqueSet.size });
    } catch (err: unknown) {
        logger.error('Failed to get stats', { error: err });
        return NextResponse.json({ uniqueVisitors: 0 });
    }
}
