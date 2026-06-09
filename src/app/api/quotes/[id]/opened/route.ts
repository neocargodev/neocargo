import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { rateLimitCheck, getClientIp } from '@/lib/rateLimit';
import { getSupabaseUrl, getSupabaseServiceRoleKey } from '@/lib/env.server';
import { logger } from '@/lib/logger';
import { isValidUUID } from '@/lib/utils';
import { isAuthenticatedUser } from '@/lib/supabase/isAuthenticated';
import { markQuoteAsOpened } from '../_shared/markAsOpened';

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Rate limit: 10 requests per minute per IP (prevents enumeration)
        const clientIp = getClientIp(request);
        const { id: quoteId } = await params;
        const rateLimitKey = `opened:${clientIp}`;
        const limit = await rateLimitCheck(rateLimitKey, { limit: 10, windowSeconds: 60 });

        if (!limit.success) {
            return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
        }

        // Validate UUID format
        if (!isValidUUID(quoteId)) {
            return NextResponse.json({ error: 'ID de cotización inválido' }, { status: 400 });
        }

        const supabase = createClient(
            getSupabaseUrl(),
            getSupabaseServiceRoleKey()
        );

        // Fetch the quote by public_uuid
        const { data: quote, error: fetchError } = await supabase
            .from('quotes')
            .select('id, status')
            .eq('public_uuid', quoteId)
            .single();

        if (fetchError || !quote) {
            return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 });
        }

        // Only update to 'opened' if still in 'sent' status AND viewer is not an admin
        if (quote.status !== 'sent') {
            return NextResponse.json({ success: true, status: quote.status });
        }

        const isAdmin = await isAuthenticatedUser(request);
        if (isAdmin) {
            return NextResponse.json({ success: true, status: quote.status });
        }

        await markQuoteAsOpened({
            supabase,
            quoteId: quote.id,
            clientIp,
            userAgent: request.headers.get('user-agent') || 'unknown',
        });

        return NextResponse.json({ success: true, status: 'opened' });
    } catch (err: unknown) {
        logger.error('Failed to mark quote as opened', { error: err, route: '/api/quotes/[id]/opened' });
        return NextResponse.json(
            { error: 'Ha ocurrido un error interno. Intenta de nuevo.' },
            { status: 500 }
        );
    }
}
