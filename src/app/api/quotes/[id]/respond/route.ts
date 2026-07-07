import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { rateLimitCheck, getClientIp } from '@/lib/rateLimit';
import { getSupabaseUrl, getSupabaseServiceRoleKey } from '@/lib/env.server';
import { logger } from '@/lib/logger';
import { isValidUUID, logActivity } from '@/lib/utils';
import type { RespondQuoteRow } from '@/features/quotes/quotes.types';

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const clientIp = getClientIp(request);
        const { id: quoteId } = await params;

        // Rate limit: 10 responses per hour per IP+quote — generous enough for re-voting
        // when the admin resets the quote status, while still preventing abuse.
        const rateLimitKey = `respond:${clientIp}:${quoteId}`;
        const limit = await rateLimitCheck(rateLimitKey, { limit: 10, windowSeconds: 3600 });

        if (!limit.success) {
            return NextResponse.json(
                { error: 'Demasiados intentos. Intenta de nuevo en una hora.' },
                { status: 429 }
            );
        }

        const supabase = createClient(
            getSupabaseUrl(),
            getSupabaseServiceRoleKey()
        );
        let body: Record<string, unknown>;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: 'El cuerpo de la solicitud debe ser JSON válido' },
                { status: 400 }
            );
        }
        const { action: rawAction, code } = body as { action: string; code: string; metadata?: Record<string, unknown> };

        if (!['accepted', 'rejected'].includes(rawAction)) {
            return NextResponse.json({ error: 'Acción no válida' }, { status: 400 });
        }

        const action = rawAction as 'accepted' | 'rejected';

        // Fetch the quote by public_uuid or quote_number
        let query = supabase
            .from('quotes')
            .select('id, status, public_uuid, access_code');

        if (isValidUUID(quoteId)) {
            query = query.eq('public_uuid', quoteId);
        } else {
            const searchPattern = quoteId.toUpperCase().startsWith('NEO-') ? quoteId : `NEO-${quoteId}`;
            query = query.eq('quote_number', searchPattern);
        }

        const { data: quote, error: fetchError } = await query.single();

        if (fetchError || !quote) {
            return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 });
        }

        const typedQuote = quote as RespondQuoteRow;

        // Verify access code — reject if no code is configured
        const storedCode = typedQuote.access_code;
        if (!storedCode) {
            return NextResponse.json(
                { error: 'Esta cotización no tiene código de acceso configurado. No se puede responder.' },
                { status: 403 }
            );
        }
        if (!code || storedCode.toUpperCase() !== code.toUpperCase()) {
            return NextResponse.json({ error: 'Código de acceso incorrecto' }, { status: 401 });
        }

        // Already responded — return success with the existing status so the UI updates correctly
        if (quote.status !== 'sent' && quote.status !== 'opened') {
            return NextResponse.json({ success: true, action: quote.status });
        }

        const updatePayload: { status: 'accepted' | 'rejected'; responded_at: string } = {
            status: action,
            responded_at: new Date().toISOString(),
        };

        const { error: updateError } = await supabase
            .from('quotes')
            .update(updatePayload)
            .eq('id', quote.id);

        if (updateError) throw updateError;

        await logActivity(supabase, {
            quoteId: quote.id,
            action,
            ipAddress: clientIp,
            userAgent: request.headers.get('user-agent') || 'unknown',
            metadata: (body as Record<string, unknown>).metadata as Record<string, unknown> || {},
        });

        return NextResponse.json({ success: true, action: action as string });
    } catch (err: unknown) {
        logger.error('Failed to respond to quote', { error: err, route: '/api/quotes/[id]/respond' });
        return NextResponse.json(
            { error: 'Ha ocurrido un error interno. Intenta de nuevo.' },
            { status: 500 }
        );
    }
}
