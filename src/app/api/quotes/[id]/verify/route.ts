import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { rateLimitCheck, getClientIp } from '@/lib/rateLimit';
import { getSupabaseUrl, getSupabaseServiceRoleKey } from '@/lib/env.server';
import { logger } from '@/lib/logger';
import { isValidUUID, unwrapJoin } from '@/lib/utils';
import { isAuthenticatedUser } from '@/lib/supabase/isAuthenticated';
import { markQuoteAsOpened } from '../_shared/markAsOpened';
import type { VerifyQuoteRow } from '@/features/quotes/quotes.types';

/**
 * POST /api/quotes/[id]/verify
 * Verifica el código de acceso de una cotización.
 * Si es correcto, retorna los datos completos de la cotización.
 * `id` es el public_uuid.
 */
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Rate limit: 60 requests per hour per IP+quote — allows clients to freely open
        // their quote without being blocked. Brute-force protection for wrong passwords
        // is handled separately further below.
        const clientIp = getClientIp(request);
        const { id: quoteId } = await params;
        const rateLimitKey = `verify:${clientIp}:${quoteId}`;
        const limit = await rateLimitCheck(rateLimitKey, { limit: 60, windowSeconds: 3600 });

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
        const { code } = body;

        if (typeof code !== 'string') {
            return NextResponse.json(
                { error: 'Código de acceso requerido' },
                { status: 400 }
            );
        }

        // Fetch the quote by public_uuid or quote_number
        let query = supabase
            .from('quotes')
            .select(`
                id, quote_number, public_uuid, status, currency, exchange_rate,
                subtotal, tax, total, total_final, total_base, notes, data, project_name, description,
                access_code, created_at, opened_at, responded_at,
                brand_id, agency_id, contact_id, delivery_photo_url,
                brands (id, name),
                agencies (id, name),
                contacts (id, name),
                user:users!quotes_user_id_public_users_fkey (settings)
            `);

        if (isValidUUID(quoteId)) {
            query = query.eq('public_uuid', quoteId);
        } else {
            const searchPattern = quoteId.toUpperCase().startsWith('NEO-') ? quoteId : `NEO-${quoteId}`;
            query = query.eq('quote_number', searchPattern);
        }

        const { data: quote, error: fetchError } = await query.single();

        if (fetchError || !quote) {
            logger.error('Quote fetch failed', { quoteId, error: fetchError });
            return NextResponse.json(
                { error: 'Cotización no encontrada' },
                { status: 404 }
            );
        }

        const typedQuote = (quote as unknown) as VerifyQuoteRow;

        // Verify access code (case-insensitive)
        // If no access_code is configured, allow access without a code
        const storedCode = typedQuote.access_code;
        const hasAccessCode = storedCode && storedCode.trim() !== '';

        if (hasAccessCode) {
            if (!code || storedCode!.toUpperCase() !== code.toUpperCase()) {
                // Strict rate limit only for wrong password attempts: 20 per hour per IP+quote
                const failKey = `verify:fail:${clientIp}:${quoteId}`;
                const failLimit = await rateLimitCheck(failKey, { limit: 20, windowSeconds: 3600 });
                if (!failLimit.success) {
                    return NextResponse.json(
                        { error: 'Demasiados intentos incorrectos. Intenta de nuevo en una hora.' },
                        { status: 429 }
                    );
                }
                return NextResponse.json(
                    { error: 'Código de acceso incorrecto' },
                    { status: 401 }
                );
            }
        }

        // Build response (strip access_code from response)
        const brand = unwrapJoin(typedQuote.brands);
        const agency = unwrapJoin(typedQuote.agencies);
        const contact = unwrapJoin(typedQuote.contacts);

        const safeQuote = {
            id: quote.id,
            quote_number: quote.quote_number,
            public_uuid: quote.public_uuid,
            status: quote.status,
            currency: quote.currency,
            exchange_rate: quote.exchange_rate,
            subtotal: quote.subtotal,
            tax: quote.tax,
            total: quote.total,
            total_final: quote.total_final,
            total_base: quote.total_base,
            notes: quote.notes,
            data: quote.data,
            project_name: quote.project_name,
            description: quote.description,
            created_at: quote.created_at,
            opened_at: quote.opened_at,
            responded_at: quote.responded_at,
            brand_name: brand?.name || null,
            agency_name: agency?.name || null,
            contact_name: contact?.name || null,
            company_info: unwrapJoin(typedQuote.user)?.settings?.company || null,
            delivery_photo_url: quote.delivery_photo_url || null
        };

        // Mark as opened if status is 'sent' AND the viewer is NOT an authenticated admin.
        // When Marco previews his own quote from the dashboard it should NOT count as "opened".
        if (quote.status === 'sent') {
            const isAdmin = await isAuthenticatedUser(request);
            if (!isAdmin) {
                await markQuoteAsOpened({
                    supabase,
                    quoteId: quote.id,
                    clientIp,
                    userAgent: request.headers.get('user-agent') || 'unknown',
                });

                safeQuote.status = 'opened';
            }
        }

        return NextResponse.json({ success: true, quote: safeQuote });
    } catch (err: unknown) {
        logger.error('Failed to verify quote', { error: err, route: '/api/quotes/[id]/verify' });
        return NextResponse.json(
            { error: 'Ha ocurrido un error interno. Intenta de nuevo.' },
            { status: 500 }
        );
    }
}
