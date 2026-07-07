'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { QuoteListItem, QuoteStatusFilter, QuotesSummary, SortConfig, SortKey, EntityFilter } from './QuotesList.types';
import { toQuoteStatus, toCurrency } from '@/lib/utils/normalize';
import { unwrapJoin, getErrorMessage } from '@/lib/utils';
import { logger } from '@/lib/logger';
import type { QuotesListRow } from '@/features/quotes/quotes.types';

const PAGE_SIZE = 25;

export function useQuotesList(entityFilter?: EntityFilter) {
    const [quotes, setQuotes] = useState<QuoteListItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filtros (server-side)
    const [statusFilter, setStatusFilter] = useState<QuoteStatusFilter>('all');
    const [currencyFilter, setCurrencyFilter] = useState<'all' | 'GTQ' | 'USD'>('all');

    // Date filters (month/year)
    const now = new Date();
    const [monthFilter, setMonthFilter] = useState<number | 'all'>(now.getMonth()); // 0-11 or 'all'
    const [yearFilter, setYearFilter] = useState<number>(now.getFullYear());

    // Search (client-side on current page)
    const [searchQuery, setSearchQuery] = useState('');

    // Sorting (server-side)
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'created_at', direction: 'desc' });

    // Available years (from DB)
    const [availableYears, setAvailableYears] = useState<number[]>([now.getFullYear()]);

    // Pagination
    const [page, setPage] = useState(0);
    const [totalCount, setTotalCount] = useState(0);

    // Summary counts (from a separate lightweight query)
    const [summary, setSummary] = useState<QuotesSummary>({ all: 0, draft: 0, sent: 0, opened: 0, accepted: 0, rejected: 0 });

    const handleSort = (key: SortKey, direction?: 'asc' | 'desc') => {
        setSortConfig((current) => {
            if (direction) {
                return { key, direction };
            }
            return {
                key,
                direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
            };
        });
        setPage(0); // Reset to first page on sort change
    };

    const supabase = createClient();

    // Map sort keys to DB column names
    const sortKeyToColumn = (key: SortKey): string => {
        const map: Record<SortKey, string> = {
            created_at: 'created_at',
            quote_number: 'quote_number',
            project_name: 'project_name',
            brand_name: 'brand_name',
            agency_name: 'agency_name',
            contact_name: 'contact_name',
            total: 'total',
            status: 'status',
        };
        return map[key] || 'created_at';
    };

    const fetchQuotes = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            // Build query with server-side filters, sorting, and pagination
            let query = supabase
                .from('quotes')
                .select(`
                    id,
                    public_uuid,
                    quote_number,
                    project_name,
                    status,
                    currency,
                    total,
                    total_final,
                    opened_at,
                    created_at,
                    brands (name),
                    agencies (name),
                    contacts (name)
                `, { count: 'exact' })
                .eq('user_id', user.id)
                .is('deleted_at', null);

            // Filter by entity if provided
            if (entityFilter) {
                if (entityFilter.type === 'brand') {
                    query = query.eq('brand_id', entityFilter.id);
                } else if (entityFilter.type === 'agency') {
                    query = query.eq('agency_id', entityFilter.id);
                } else if (entityFilter.type === 'contact') {
                    query = query.eq('contact_id', entityFilter.id);
                }
            }

            // Server-side filters
            if (statusFilter !== 'all') {
                query = query.eq('status', statusFilter);
            }
            if (currencyFilter !== 'all') {
                query = query.eq('currency', currencyFilter);
            }

            // Date range filter (month/year)
            if (monthFilter !== 'all') {
                const startDate = new Date(yearFilter, monthFilter, 1).toISOString();
                const endDate = new Date(yearFilter, monthFilter + 1, 1).toISOString();
                query = query.gte('created_at', startDate).lt('created_at', endDate);
            } else {
                // Filter by year only
                const startDate = new Date(yearFilter, 0, 1).toISOString();
                const endDate = new Date(yearFilter + 1, 0, 1).toISOString();
                query = query.gte('created_at', startDate).lt('created_at', endDate);
            }

            // Server-side sorting
            const column = sortKeyToColumn(sortConfig.key);
            query = query.order(column, { ascending: sortConfig.direction === 'asc' });

            // Pagination
            const from = page * PAGE_SIZE;
            const to = from + PAGE_SIZE - 1;
            query = query.range(from, to);

            const { data, error, count } = await query;

            if (error) throw error;

            setTotalCount(count ?? 0);

            const formattedQuotes: QuoteListItem[] = ((data || []) as QuotesListRow[]).map((q) => ({
                id: q.id,
                public_uuid: q.public_uuid,
                quote_number: q.quote_number,
                project_name: q.project_name || 'Sin Título',
                status: toQuoteStatus(q.status),
                brand_name: unwrapJoin(q.brands)?.name || 'Sin Marca',
                agency_name: unwrapJoin(q.agencies)?.name || null,
                contact_name: unwrapJoin(q.contacts)?.name || null,
                currency: toCurrency(q.currency),
                total: Number(q.total),
                total_final: q.total_final ? Number(q.total_final) : null,
                opened_at: q.opened_at,
                created_at: q.created_at,
            }));

            setQuotes(formattedQuotes);
        } catch (err: unknown) {
            // Ignore abort errors as they are expected when filters change rapidly
            if (err instanceof Error && err.name === 'AbortError') {
                return;
            }
            logger.error('Quotes fetch failed', { error: err });
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, [supabase, statusFilter, currencyFilter, monthFilter, yearFilter, sortConfig, page, entityFilter]);

    // Fetch summary counts (lightweight, separate from paginated query)
    const fetchSummary = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Optional: for entity view, the summary logic might need to apply entityFilter 
            // but the RPC doesn't support generic filtering right now. Default to getting total user counts or we skip summary.
            // Since we use the RPC which takes only user_id, we will pass for now.
            const { data } = await supabase.rpc('get_quote_summary', { p_user_id: user.id });

            if (data) {
                const counts: QuotesSummary = { all: 0, draft: 0, sent: 0, opened: 0, accepted: 0, rejected: 0 };
                (data as { status: string; count: number }[]).forEach((row) => {
                    const s = row.status as keyof Omit<QuotesSummary, 'all'>;
                    if (s in counts) counts[s] = Number(row.count);
                    counts.all += Number(row.count);
                });
                setSummary(counts);
            }
        } catch (err) {
            logger.warn('Non-critical: summary fetch failed', { error: err });
        }
    }, [supabase]);

    // Month change handler
    const handleMonthChange = (val: string) => {
        if (val === 'all') {
            setMonthFilter('all');
        } else {
            setMonthFilter(Number(val));
        }
    };

    // Reset page when filters change
    useEffect(() => {
        setPage(0);
    }, [statusFilter, currencyFilter, monthFilter, yearFilter]);

    useEffect(() => {
        fetchQuotes();
    }, [fetchQuotes]);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    // Set up Realtime Subscription for Quote Updates
    useEffect(() => {
        const fetchSessionAndSubscribe = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const subscription = supabase
                .channel('realtime_quotes_status')
                .on(
                    'postgres_changes',
                    {
                        event: 'UPDATE',
                        schema: 'public',
                        table: 'quotes',
                        filter: `user_id=eq.${user.id}`,
                    },
                    (payload) => {
                        logger.info('Quote updated via realtime', payload);
                        // Refresh the list and summary to show new status
                        fetchQuotes();
                        fetchSummary();
                    }
                )
                .subscribe();

            return () => {
                supabase.removeChannel(subscription);
            };
        };

        const cleanupPromise = fetchSessionAndSubscribe();
        return () => {
            cleanupPromise.then(cleanup => {
                if (cleanup) cleanup();
            });
        };
    }, [supabase, fetchQuotes, fetchSummary]);

    // Fetch available years from DB
    const fetchAvailableYears = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data } = await supabase
                .from('quotes')
                .select('created_at')
                .eq('user_id', user.id)
                .is('deleted_at', null)
                .order('created_at', { ascending: true });

            if (data && data.length > 0) {
                const years = [...new Set(
                    data.map(q => new Date(q.created_at).getFullYear())
                )].sort((a, b) => a - b);
                setAvailableYears(years);
            }
        } catch (err) {
            logger.warn('Non-critical: available years fetch failed', { error: err });
        }
    }, [supabase]);

    useEffect(() => {
        fetchAvailableYears();
    }, [fetchAvailableYears]);

    // Client-side search filtering on the current page
    const filteredQuotes = useMemo(() => {
        if (!searchQuery) return quotes;
        const searchLower = searchQuery.toLowerCase();
        return quotes.filter(q =>
            q.quote_number.toLowerCase().includes(searchLower) ||
            q.project_name.toLowerCase().includes(searchLower) ||
            q.brand_name.toLowerCase().includes(searchLower) ||
            (q.agency_name?.toLowerCase().includes(searchLower) || false) ||
            (q.contact_name?.toLowerCase().includes(searchLower) || false)
        );
    }, [quotes, searchQuery]);

    const hasNextPage = (page + 1) * PAGE_SIZE < totalCount;
    const hasPrevPage = page > 0;

    return {
        quotes: filteredQuotes,
        summary,
        isLoading,
        error,
        statusFilter,
        setStatusFilter,
        searchQuery,
        setSearchQuery,
        currencyFilter,
        setCurrencyFilter,
        // Date filters
        monthFilter,
        handleMonthChange,
        yearFilter,
        setYearFilter,
        availableYears,
        sortConfig,
        handleSort,
        refresh: fetchQuotes,
        // Pagination
        page,
        setPage,
        totalCount,
        hasNextPage,
        hasPrevPage,
        pageSize: PAGE_SIZE,
    };
}
