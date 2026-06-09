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

        if (!isValidUUID(quoteId)) {
            return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
        }

        const supabase = createClient(
            getSupabaseUrl(),
            getSupabaseServiceRoleKey()
        );

        const { data: quote, error } = await supabase
            .from('quotes')
            .select('access_code, status')
            .eq('public_uuid', quoteId)
            .single();

        if (error || !quote) {
            return NextResponse.json({ error: 'No encontrada' }, { status: 404 });
        }

        return NextResponse.json({
            hasAccessCode: !!quote.access_code && quote.access_code.trim() !== '',
            status: quote.status,
        });
    } catch (err: unknown) {
        logger.error('Failed to get quote meta', { error: err });
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }
}
