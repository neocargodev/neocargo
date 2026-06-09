import { Building2, Briefcase, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { logger } from '@/lib/logger';
import { DirectoryItem } from '../../useDirectory';

/* ── Constants / Mappings ── */

const TYPE_TO_ROUTE: Record<string, string> = {
    agencia: 'agency',
    marca: 'brand',
    contacto: 'contact',
};

/** Returns the route segment for a given entity type */
export const getRouteForType = (type: string): string =>
    TYPE_TO_ROUTE[type] || type;

/** Splits a formatted billing string into integer and decimal parts */
const splitBilling = (formatted: string) => {
    const parts = formatted.split('.');
    return {
        integer: parts[0],
        decimal: parts.length > 1 ? `.${parts[1]}` : '',
    };
};

/* ── Hook ── */

export const useEntityCardLogic = (item: DirectoryItem) => {
    const supabase = useSupabase();
    const [metrics, setMetrics] = useState({ billing: 0, approvedQuotes: 0, lastWork: null as string | null });

    const getTypeIcon = (type: DirectoryItem['type']) => {
        switch (type) {
            case 'agencia': return Building2;
            case 'marca': return Briefcase;
            case 'contacto': return User;
            default: return Building2;
        }
    };

    const typeLabel = item.type;

    const Icon = getTypeIcon(item.type);

    const displayLabel = typeLabel;

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const entityType = item.type === 'agencia' ? 'agency' : item.type === 'marca' ? 'brand' : 'contact';
                const quoteColumn = entityType === 'agency' ? 'agency_id' : entityType === 'brand' ? 'brand_id' : 'contact_id';
                const [metricsResult, approvedResult, lastApprovedResult] = await Promise.all([
                    supabase.rpc('get_entity_metrics', {
                        p_entity_type: entityType,
                        p_entity_id: item.id
                    }),
                    supabase
                        .from('quotes')
                        .select('id', { count: 'exact', head: true })
                        .eq(quoteColumn, item.id)
                        .eq('status', 'accepted'),
                    supabase
                        .from('quotes')
                        .select('created_at')
                        .eq(quoteColumn, item.id)
                        .eq('status', 'accepted')
                        .order('created_at', { ascending: false })
                        .limit(1)
                        .maybeSingle()
                ]);

                const { data, error } = metricsResult;
                const { count: approvedCount, error: approvedError } = approvedResult;
                const { data: lastApprovedQuote, error: lastApprovedError } = lastApprovedResult;

                if (error) {
                    logger.error(`Error fetching metrics for ${item.name}`, { error: error.message });
                }

                if (approvedError) {
                    logger.error(`Error fetching approved quotes for ${item.name}`, { error: approvedError.message });
                }

                if (lastApprovedError) {
                    logger.error(`Error fetching last approved quote for ${item.name}`, { error: lastApprovedError.message });
                }

                setMetrics({
                    billing: Number(data?.billing || 0),
                    approvedQuotes: Number(data?.approved_quotes ?? approvedCount ?? 0),
                    lastWork: lastApprovedQuote?.created_at || null,
                });
            } catch (err) {
                logger.error(`Unexpected error fetching metrics for ${item.name}`, { error: err });
            }
        };

        fetchMetrics();
    }, [item.id, item.name, item.type, supabase]);

    const billing = new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ' }).format(metrics.billing);
    const billingParts = splitBilling(billing);
    const approvedQuotes = metrics.approvedQuotes;
    const lastWork = metrics.lastWork
        ? new Date(metrics.lastWork).toLocaleDateString('es-GT', { day: '2-digit', month: 'short', year: 'numeric' })
        : 'Sin cotizaciones aprobadas';

    return {
        Icon,
        typeLabel,
        displayLabel,
        billing,
        billingParts,
        approvedQuotes,
        lastWork,
    };
};
