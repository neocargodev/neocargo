import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseUrl, getSupabaseServiceRoleKey } from '@/lib/env.server';
import { logger } from '@/lib/logger';
import { isAuthenticatedUser } from '@/lib/supabase/isAuthenticated';
import { getR2Object, putR2Object, deleteR2Object } from '@/lib/r2';

// Helper to check if a string is a valid UUID
const isValidUUID = (val: string) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(val);
};

/**
 * GET /api/quotes/[id]/delivery-photo
 * Streams the delivery photo from Cloudflare R2.
 * [id] can be the standard quote ID (UUID) or public_uuid.
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Check if the R2 key was passed as a query parameter (cache-busting optimization)
        const searchParams = request.nextUrl.searchParams;
        const queryKey = searchParams.get('k');
        
        let photoKey = queryKey;
        
        // Secure validation: only use queryKey directly if it matches the quote ID pattern
        if (!photoKey || !photoKey.includes(`quote_${id}`)) {
            // Fallback to database lookup if queryKey is missing or does not match
            const supabase = createClient(getSupabaseUrl(), getSupabaseServiceRoleKey());
            
            let query = supabase.from('quotes').select('id, delivery_photo_url');
            if (isValidUUID(id)) {
                query = query.or(`id.eq.${id},public_uuid.eq.${id}`);
            } else {
                const searchPattern = id.toUpperCase().startsWith('NEO-') ? id : `NEO-${id}`;
                query = query.eq('quote_number', searchPattern);
            }

            const { data: quote, error } = await query.single();
            if (error || !quote) {
                return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 });
            }
            photoKey = quote.delivery_photo_url;
        }

        if (!photoKey) {
            return NextResponse.json({ error: 'No hay fotografía asociada' }, { status: 404 });
        }

        // If it's a legacy Supabase storage URL (starts with http), redirect to it
        if (photoKey.startsWith('http')) {
            return NextResponse.redirect(photoKey);
        }

        // Fetch object from Cloudflare R2 using REST API
        try {
            const { body, contentType } = await getR2Object(photoKey);

            return new Response(Buffer.from(body), {
                headers: {
                    'Content-Type': contentType,
                    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
                },
            });
        } catch (r2Err: any) {
            logger.error('Failed to fetch from R2', { key: photoKey, error: r2Err });
            return NextResponse.json({ error: 'Error al recuperar archivo de R2' }, { status: 500 });
        }
    } catch (err: unknown) {
        logger.error('Failed to get delivery photo', { error: err });
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }
}

/**
 * POST /api/quotes/[id]/delivery-photo
 * Uploads a delivery photo to R2 and updates the database.
 * Replaces and deletes any previously uploaded photo for the quote.
 */
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // 1. Verify authentication
        const isAdmin = await isAuthenticatedUser(request);
        if (!isAdmin) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        // Check for missing credentials to provide clear feedback
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;
        if (!apiToken) {
            return NextResponse.json({ 
                error: 'Faltan credenciales de Cloudflare en .env.local (CLOUDFLARE_API_TOKEN)' 
            }, { status: 400 });
        }

        const { id: quoteId } = await params;
        if (!isValidUUID(quoteId)) {
            return NextResponse.json({ error: 'ID de cotización inválido' }, { status: 400 });
        }

        // 2. Parse request formData
        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        if (!file) {
            return NextResponse.json({ error: 'No se recibió ningún archivo' }, { status: 400 });
        }

        // Validate image type
        if (!file.type.startsWith('image/')) {
            return NextResponse.json({ error: 'El archivo debe ser una imagen' }, { status: 400 });
        }

        // Limit size to 5MB
        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json({ error: 'La imagen debe pesar menos de 5MB' }, { status: 400 });
        }

        const supabase = createClient(getSupabaseUrl(), getSupabaseServiceRoleKey());

        // 3. Fetch quote to get creation date (for year/month folder structure) and old photo url
        const { data: quote, error: quoteError } = await supabase
            .from('quotes')
            .select('id, created_at, delivery_photo_url')
            .eq('id', quoteId)
            .single();

        if (quoteError || !quote) {
            return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 });
        }

        // 4. If there's an existing photo key in R2, delete it to prevent floating files
        const oldKey = quote.delivery_photo_url;
        if (oldKey && !oldKey.startsWith('http')) {
            try {
                await deleteR2Object(oldKey);
                logger.info('Deleted old receipt from R2 successfully', { key: oldKey });
            } catch (r2DelErr) {
                logger.error('Failed to delete old key from R2', { key: oldKey, error: r2DelErr });
            }
        }

        // 5. Upload new image to R2
        const date = new Date(quote.created_at);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const fileExt = file.name.split('.').pop() || 'jpg';
        const key = `receipts/${year}/${month}/quote_${quote.id}/${Date.now()}.${fileExt}`;

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        await putR2Object(key, buffer, file.type);

        // 6. Update database with the R2 key
        const { error: updateError } = await supabase
            .from('quotes')
            .update({ delivery_photo_url: key })
            .eq('id', quoteId);

        if (updateError) throw updateError;

        return NextResponse.json({ success: true, url: key });
    } catch (err: unknown) {
        logger.error('Failed to upload delivery photo', { error: err });
        const errMsg = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ error: `error interno: ${errMsg.toLowerCase()}` }, { status: 500 });
    }
}

/**
 * DELETE /api/quotes/[id]/delivery-photo
 * Deletes the delivery photo from R2 and clears the database column.
 */
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // 1. Verify authentication
        const isAdmin = await isAuthenticatedUser(request);
        if (!isAdmin) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        // Check for missing credentials to provide clear feedback
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;
        if (!apiToken) {
            return NextResponse.json({ 
                error: 'Faltan credenciales de Cloudflare en .env.local (CLOUDFLARE_API_TOKEN)' 
            }, { status: 400 });
        }

        const { id: quoteId } = await params;
        if (!isValidUUID(quoteId)) {
            return NextResponse.json({ error: 'ID de cotización inválido' }, { status: 400 });
        }

        const supabase = createClient(getSupabaseUrl(), getSupabaseServiceRoleKey());

        // 2. Fetch quote to get old photo key
        const { data: quote, error: quoteError } = await supabase
            .from('quotes')
            .select('id, delivery_photo_url')
            .eq('id', quoteId)
            .single();

        if (quoteError || !quote) {
            return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 });
        }

        // 3. Delete from R2
        const oldKey = quote.delivery_photo_url;
        if (oldKey && !oldKey.startsWith('http')) {
            try {
                await deleteR2Object(oldKey);
                logger.info('Deleted receipt from R2 successfully', { key: oldKey });
            } catch (r2DelErr) {
                logger.error('Failed to delete key from R2', { key: oldKey, error: r2DelErr });
            }
        }

        // 4. Update database
        const { error: updateError } = await supabase
            .from('quotes')
            .update({ delivery_photo_url: null })
            .eq('id', quoteId);

        if (updateError) throw updateError;

        return NextResponse.json({ success: true });
    } catch (err: unknown) {
        logger.error('Failed to delete delivery photo', { error: err });
        const errMsg = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ error: `error interno: ${errMsg.toLowerCase()}` }, { status: 500 });
    }
}
