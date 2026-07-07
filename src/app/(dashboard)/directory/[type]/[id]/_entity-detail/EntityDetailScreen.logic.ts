'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSupabase } from '@/hooks/useSupabase';
import { useHeaderStore } from '@/stores/header.store';
import { unwrapJoin, getErrorMessage } from '@/lib/utils';
import { logger } from '@/lib/logger';
import type {
    EntityDetailScreenProps,
    EntityDetail,
    EntityMetrics,
    RelatedEntity,
    SimpleQuote,
} from './EntityDetailScreen.types';
import type { EntityQuoteRow } from '@/features/quotes/quotes.types';

const TYPE_TO_TABLE: Record<string, string> = {
    brand: 'brands',
    agency: 'agencies',
    contact: 'contacts',
};

const TYPE_LABELS: Record<string, string> = {
    brand: 'Marca',
    agency: 'Agencia',
    contact: 'Contacto',
};

export function useEntityDetailLogic({ type, entityId }: EntityDetailScreenProps) {
    const router = useRouter();
    const resetHeader = useHeaderStore(s => s.resetHeader);

    const [entity, setEntity] = useState<EntityDetail | null>(null);
    const [metrics, setMetrics] = useState<EntityMetrics | null>(null);
    const [relatedEntities, setRelatedEntities] = useState<RelatedEntity[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter states
    const [selectedYear, setSelectedYear] = useState<string>('all');
    const [availableYears, setAvailableYears] = useState<string[]>([]);
    const [allQuotes, setAllQuotes] = useState<SimpleQuote[]>([]);

    const supabase = useSupabase();
    const table = TYPE_TO_TABLE[type];
    const typeLabel = TYPE_LABELS[type];
    const fkColumn = `${type}_id`; // brand_id, agency_id, contact_id

    const fetchEntityDetail = useCallback(async (isInitial = false) => {
        if (isInitial) setIsLoading(true);
        setError(null);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            // 1. Fetch entity info
            const { data: entityData, error: entityError } = await supabase
                .from(table)
                .select('*')
                .eq('id', entityId)
                .eq('user_id', user.id)
                .single();

            if (entityError) throw entityError;
            setEntity(entityData);

            // 2. Fetch quotes related to this entity
            const { data: quotesData, error: quotesError } = await supabase
                .from('quotes')
                .select(`
                    id, quote_number, project_name, status, total, total_final,
                    currency, created_at,
                    brands (id, name),
                    agencies (id, name),
                    contacts (id, name)
                `)
                .eq('user_id', user.id)
                .is('deleted_at', null)
                .eq(fkColumn, entityId)
                .order('created_at', { ascending: false });

            if (quotesError) throw quotesError;

            const formattedQuotes = ((quotesData || []) as EntityQuoteRow[]).map((q) => ({
                id: q.id,
                quote_number: q.quote_number,
                project_name: q.project_name || 'Sin nombre',
                status: q.status as 'draft' | 'sent' | 'accepted' | 'rejected',
                total: Number(q.total_final || q.total),
                currency: q.currency as 'GTQ' | 'USD',
                created_at: q.created_at,
            }));

            setAllQuotes(formattedQuotes);

            // 3. Extract available years
            const years = Array.from(new Set(formattedQuotes.map(q => new Date(q.created_at).getFullYear().toString()))).sort((a, b) => b.localeCompare(a));
            setAvailableYears(years);

            // 4. Collect related entities from all quotes
            const related = new Map<string, RelatedEntity>();
            ((quotesData || []) as EntityQuoteRow[]).forEach((q) => {
                if (type !== 'brand' && q.brands) {
                    const b = unwrapJoin(q.brands);
                    if (b && !related.has(`brand-${b.id}`)) {
                        related.set(`brand-${b.id}`, { id: b.id, name: b.name, type: 'brand' });
                    }
                }
                if (type !== 'agency' && q.agencies) {
                    const a = unwrapJoin(q.agencies);
                    if (a && !related.has(`agency-${a.id}`)) {
                        related.set(`agency-${a.id}`, { id: a.id, name: a.name, type: 'agency' });
                    }
                }
                if (type !== 'contact' && q.contacts) {
                    const c = unwrapJoin(q.contacts);
                    if (c && !related.has(`contact-${c.id}`)) {
                        related.set(`contact-${c.id}`, { id: c.id, name: c.name, type: 'contact' });
                    }
                }
            });
            setRelatedEntities(Array.from(related.values()));

        } catch (err: unknown) {
            logger.error('Entity detail fetch failed', { error: err });
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, [entityId, fkColumn, supabase, table, type]);

    // Metrics calculation logic
    useEffect(() => {
        if (allQuotes.length === 0) return;

        const filteredQuotes = selectedYear === 'all'
            ? allQuotes
            : allQuotes.filter(q => new Date(q.created_at).getFullYear().toString() === selectedYear);

        const accepted = filteredQuotes.filter(q => q.status === 'accepted');
        const sent = filteredQuotes.filter(q => ['sent', 'accepted', 'rejected'].includes(q.status));
        const pending = filteredQuotes.filter(q => q.status === 'sent');

        setMetrics({
            totalRevenue: accepted.reduce((sum, q) => sum + q.total, 0),
            totalProjects: filteredQuotes.length,
            acceptanceRate: sent.length > 0 ? Math.round((accepted.length / sent.length) * 100) : 0,
            pendingQuotes: pending.length,
        });
    }, [selectedYear, allQuotes]);

    useEffect(() => {
        fetchEntityDetail(true);
        return () => resetHeader();
    }, [fetchEntityDetail, resetHeader]);

    const handleNewQuote = () => {
        router.push(`/dashboard/quotes/new?${type}Id=${entityId}`);
    };

    const handleGoToEntity = (relatedType: string, relatedId: string) => {
        router.push(`/directory/${relatedType}/${relatedId}`);
    };

    return {
        entity,
        setEntity,
        metrics,
        relatedEntities,
        isLoading,
        error,
        typeLabel,
        selectedYear,
        setSelectedYear,
        availableYears,
        handleNewQuote,
        handleGoToEntity,
        refresh: fetchEntityDetail,
    };
}
