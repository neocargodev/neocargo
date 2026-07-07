import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { isValidUUID } from '@/lib/utils';
import { getSupabaseUrl, getSupabaseServiceRoleKey } from '@/lib/env.server';
import { logger } from '@/lib/logger';

/**
 * GET /api/quotes/[id]/meta
 * Returns lightweight metadata about a quote (no auth required).
 * Used by the public quote page to determine if a password gate is needed.
 */
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: quoteId } = await params;

        const supabase = createClient(
            getSupabaseUrl(),
            getSupabaseServiceRoleKey()
        );

        let query = supabase.from('quotes').select(`
            access_code, status,
            user:users!quotes_user_id_public_users_fkey (settings)
        `);

        if (isValidUUID(quoteId)) {
            query = query.eq('public_uuid', quoteId);
        } else {
            const searchPattern = quoteId.toUpperCase().startsWith('NEO-') ? quoteId : `NEO-${quoteId}`;
            query = query.eq('quote_number', searchPattern);
        }

        const { data: quote, error } = await query.single();

        if (error || !quote) {
            return NextResponse.json({ error: 'No encontrada' }, { status: 404 });
        }

        const typedQuote = quote as any;
        const companyInfo = typedQuote.user?.settings?.company || null;

        return NextResponse.json({
            hasAccessCode: !!quote.access_code && quote.access_code.trim() !== '',
            status: quote.status,
            company_info: companyInfo,
        });
    } catch (err: unknown) {
        logger.error('Failed to get quote meta', { error: err });
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }
}
