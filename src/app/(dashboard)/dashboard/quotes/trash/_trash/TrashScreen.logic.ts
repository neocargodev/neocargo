'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { useQuoteActions } from '@/features/quotes/hooks/useQuoteActions';
import { showToast } from '@/components/ui/toast/Toast';
import { getErrorMessage, unwrapJoin } from '@/lib/utils';
import { logger } from '@/lib/logger';
import type { TrashQuoteItem } from './TrashScreen.types';

export function useTrashScreenLogic() {
    const supabase = useSupabase();
    const [quotes, setQuotes] = useState<TrashQuoteItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showEmptyConfirm, setShowEmptyConfirm] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<TrashQuoteItem | null>(null);

    const filteredQuotes = quotes.filter((q) => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        return (
            q.project_name.toLowerCase().includes(query) ||
            q.quote_number.toLowerCase().includes(query) ||
            q.brand_name.toLowerCase().includes(query) ||
            (q.agency_name && q.agency_name.toLowerCase().includes(query))
        );
    });

    const fetchDeletedQuotes = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('no hay sesión activa');

            const { data, error } = await supabase
                .from('quotes')
                .select(`
                    id,
                    quote_number,
                    project_name,
                    status,
                    currency,
                    total,
                    total_final,
                    created_at,
                    deleted_at,
                    brands (name),
                    agencies (name),
                    contacts (name)
                `)
                .eq('user_id', user.id)
                .not('deleted_at', 'is', null)
                .order('deleted_at', { ascending: false });

            if (error) throw error;

            const formatted: TrashQuoteItem[] = (data || []).map((q: any) => ({
                id: q.id,
                quote_number: q.quote_number,
                project_name: q.project_name || 'sin título',
                status: q.status,
                brand_name: unwrapJoin(q.brands)?.name || 'sin marca',
                agency_name: unwrapJoin(q.agencies)?.name || null,
                contact_name: unwrapJoin(q.contacts)?.name || null,
                currency: q.currency,
                total: Number(q.total),
                total_final: q.total_final ? Number(q.total_final) : null,
                created_at: q.created_at,
                deleted_at: q.deleted_at,
            }));

            setQuotes(formatted);
        } catch (err: unknown) {
            logger.error('failed to fetch deleted quotes', { error: err });
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, [supabase]);

    const { restoreQuote, permanentlyDeleteQuote, emptyTrash } = useQuoteActions(fetchDeletedQuotes);

    useEffect(() => {
        fetchDeletedQuotes();
    }, [fetchDeletedQuotes]);

    const handleRestore = async (quote: TrashQuoteItem) => {
        await restoreQuote(quote.id, quote.quote_number);
    };

    const handleDeleteClick = (quote: TrashQuoteItem) => {
        setShowDeleteConfirm(quote);
    };

    const handleDeleteConfirm = async () => {
        if (!showDeleteConfirm) return;
        await permanentlyDeleteQuote(showDeleteConfirm.id, showDeleteConfirm.quote_number);
        setShowDeleteConfirm(null);
    };

    const handleEmptyClick = () => {
        if (quotes.length === 0) {
            showToast('error', 'la papelera ya está vacía');
            return;
        }
        setShowEmptyConfirm(true);
    };

    const handleEmptyConfirm = async () => {
        await emptyTrash();
        setShowEmptyConfirm(false);
    };

    return {
        quotes: filteredQuotes,
        rawQuotes: quotes,
        searchQuery,
        setSearchQuery,
        isLoading,
        error,
        showEmptyConfirm,
        setShowEmptyConfirm,
        showDeleteConfirm,
        setShowDeleteConfirm,
        handleRestore,
        handleDeleteClick,
        handleDeleteConfirm,
        handleEmptyClick,
        handleEmptyConfirm,
        refresh: fetchDeletedQuotes,
    };
}
