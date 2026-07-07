'use client';

import { useState } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import { getErrorMessage, toTitleCase } from '@/lib/utils';

export function useQuoteActions(onMutate?: () => void) {
    const [isDuplicating, setIsDuplicating] = useState(false);
    const supabase = useSupabase();

    const duplicate = async (quoteId: string) => {
        if (isDuplicating) return;
        setIsDuplicating(true);

        try {
            const { data: original, error: fetchError } = await supabase
                .from('quotes')
                .select('*')
                .eq('id', quoteId)
                .single();

            if (fetchError || !original) throw new Error('No se pudo leer la cotización original');

            const { data: quoteNumber, error: fnError } = await supabase.rpc('generate_quote_number');
            if (fnError) throw fnError;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            const duplicatedAt = new Date().toISOString();

            const { error: insertError } = await supabase
                .from('quotes')
                .insert({
                    user_id: user.id,
                    quote_number: quoteNumber,
                    project_name: original.project_name,
                    description: original.description,
                    brand_id: original.brand_id,
                    agency_id: original.agency_id,
                    contact_id: original.contact_id,
                    status: 'draft',
                    currency: original.currency,
                    exchange_rate: original.exchange_rate,
                    subtotal: original.subtotal,
                    tax: original.tax,
                    total: original.total,
                    total_base: 0,
                    notes: original.notes,
                    terms: original.terms,
                    data: original.data,
                    created_at: duplicatedAt,
                    valid_until: null,
                });

            if (insertError) throw insertError;
            showToast('success', `Cotización duplicada como ${quoteNumber}`);
            onMutate?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `Error al duplicar: ${message}`);
        } finally {
            setIsDuplicating(false);
        }
    };

    const deleteQuote = async (quoteId: string, quoteNumber: string) => {
        try {
            // Delete delivery photo immediately from R2 when moving to trash
            const { data: quote } = await supabase
                .from('quotes')
                .select('delivery_photo_url')
                .eq('id', quoteId)
                .single();

            if (quote?.delivery_photo_url) {
                await fetch(`/api/quotes/${quoteId}/delivery-photo`, { method: 'DELETE' });
            }

            const { error } = await supabase
                .from('quotes')
                .update({ deleted_at: new Date().toISOString() })
                .eq('id', quoteId);
            if (error) throw error;
            showToast('success', `cotización ${quoteNumber.toLowerCase()} movida a la papelera`);
            onMutate?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `error al mover a la papelera: ${message.toLowerCase()}`);
        }
    };

    const restoreQuote = async (quoteId: string, quoteNumber: string) => {
        try {
            const { error } = await supabase
                .from('quotes')
                .update({ deleted_at: null })
                .eq('id', quoteId);
            if (error) throw error;
            showToast('success', `cotización ${quoteNumber.toLowerCase()} restaurada`);
            onMutate?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `error al restaurar: ${message.toLowerCase()}`);
        }
    };

    const permanentlyDeleteQuote = async (quoteId: string, quoteNumber: string) => {
        try {
            // Ensure delivery photo is deleted from R2 if it wasn't already
            const { data: quote } = await supabase
                .from('quotes')
                .select('delivery_photo_url')
                .eq('id', quoteId)
                .single();

            if (quote?.delivery_photo_url) {
                await fetch(`/api/quotes/${quoteId}/delivery-photo`, { method: 'DELETE' });
            }

            const { error } = await supabase
                .from('quotes')
                .delete()
                .eq('id', quoteId);
            if (error) throw error;
            showToast('success', `cotización ${quoteNumber.toLowerCase()} eliminada definitivamente`);
            onMutate?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `error al eliminar definitivamente: ${message.toLowerCase()}`);
        }
    };

    const emptyTrash = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('no hay sesión activa');

            // 1. Get all quotes in trash with delivery photos
            const { data: quotesInTrash } = await supabase
                .from('quotes')
                .select('id, delivery_photo_url')
                .eq('user_id', user.id)
                .not('deleted_at', 'is', null);

            // 2. Delete all photos in R2 in parallel
            if (quotesInTrash && quotesInTrash.length > 0) {
                const deletePromises = quotesInTrash
                    .filter(q => q.delivery_photo_url)
                    .map(q => fetch(`/api/quotes/${q.id}/delivery-photo`, { method: 'DELETE' }));
                await Promise.all(deletePromises);
            }

            const { error } = await supabase
                .from('quotes')
                .delete()
                .eq('user_id', user.id)
                .not('deleted_at', 'is', null);
            if (error) throw error;
            showToast('success', 'papelera vaciada correctamente');
            onMutate?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `error al vaciar la papelera: ${message.toLowerCase()}`);
        }
    };

    const saveAsTemplate = async (quoteId: string, meta: { name: string; description: string; icon: string; color: string }) => {
        try {
            const { data: quote, error: fetchError } = await supabase
                .from('quotes')
                .select('*')
                .eq('id', quoteId)
                .single();

            if (fetchError || !quote) throw new Error('No se pudo leer la cotización');

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            const payload = {
                user_id: user.id,
                name: toTitleCase(meta.name),
                description: meta.description,
                data: {
                    sections: quote.data?.sections || [],
                    extras: quote.data?.extras || [],
                    taxes: quote.data?.taxes || [],
                    terms: quote.data?.terms || '',
                    meta: {
                        icon: meta.icon,
                        color: meta.color,
                        categories: [],
                        usageCount: 0,
                    }
                }
            };

            const { error: insertError } = await supabase
                .from('quote_templates')
                .insert(payload);

            if (insertError) throw insertError;

            showToast('success', 'Plantilla guardada exitosamente');
            onMutate?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `Error al guardar plantilla: ${message}`);
        }
    };

    const updateStatus = async (quoteId: string, newStatus: string) => {
        try {
            const { error } = await supabase
                .from('quotes')
                .update({ status: newStatus })
                .eq('id', quoteId);
            if (error) throw error;
            showToast('success', 'Estado actualizado');
            onMutate?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `Error al actualizar estado: ${message}`);
        }
    };

    return { duplicate, deleteQuote, restoreQuote, permanentlyDeleteQuote, emptyTrash, saveAsTemplate, updateStatus, isDuplicating };
}
