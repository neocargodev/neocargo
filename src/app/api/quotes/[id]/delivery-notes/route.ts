import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseUrl, getSupabaseServiceRoleKey } from '@/lib/env.server';
import { logger } from '@/lib/logger';
import { isAuthenticatedUser } from '@/lib/supabase/isAuthenticated';

const isValidUUID = (val: string) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(val);
};

/**
 * GET /api/quotes/[id]/delivery-notes
 * Returns the private delivery notes for a specific quote.
 * Accessible only to authenticated admins.
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const isAdmin = await isAuthenticatedUser(request);
        if (!isAdmin) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const { id } = await params;
        if (!isValidUUID(id)) {
            return NextResponse.json({ error: 'ID de cotización inválido' }, { status: 400 });
        }

        const supabase = createClient(getSupabaseUrl(), getSupabaseServiceRoleKey());
        const { data: quote, error } = await supabase
            .from('quotes')
            .select('delivery_notes')
            .eq('id', id)
            .single();

        if (error || !quote) {
            return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 });
        }

        return NextResponse.json({ deliveryNotes: quote.delivery_notes });
    } catch (err: unknown) {
        logger.error('Failed to get delivery notes', { error: err });
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }
}

/**
 * PATCH /api/quotes/[id]/delivery-notes
 * Updates the private delivery notes for a specific quote.
 * Accessible only to authenticated admins.
 */
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const isAdmin = await isAuthenticatedUser(request);
        if (!isAdmin) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const { id } = await params;
        if (!isValidUUID(id)) {
            return NextResponse.json({ error: 'ID de cotización inválido' }, { status: 400 });
        }

        const body = await request.json();
        const { notes } = body;

        const supabase = createClient(getSupabaseUrl(), getSupabaseServiceRoleKey());
        const { error } = await supabase
            .from('quotes')
            .update({ delivery_notes: notes || null })
            .eq('id', id);

        if (error) {
            throw error;
        }

        return NextResponse.json({ success: true, deliveryNotes: notes || null });
    } catch (err: unknown) {
        logger.error('Failed to update delivery notes', { error: err });
        const errMsg = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ error: `error interno: ${errMsg.toLowerCase()}` }, { status: 500 });
    }
}
