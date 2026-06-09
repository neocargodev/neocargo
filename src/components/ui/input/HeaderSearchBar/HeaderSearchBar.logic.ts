'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSupabase } from '@/hooks/useSupabase';
import { logger } from '@/lib/logger';
import type { SearchResult, SearchResultGroup } from './HeaderSearchBar.types';

interface QuoteSearchRow {
    id: string;
    quote_number: string;
    project_name: string | null;
    status: string;
    public_uuid: string | null;
}

interface NameSearchRow {
    id: string;
    name: string;
}

interface ContactSearchRow {
    id: string;
    name: string;
    email: string | null;
}

interface CatalogSearchRow {
    id: string;
    description: string;
    category: string | null;
    unit_price: number;
}

const DEBOUNCE_MS = 300;
const MAX_PER_CATEGORY = 4;

export function useHeaderSearchBar() {
    const router = useRouter();
    const supabase = useSupabase();

    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [results, setResults] = useState<SearchResultGroup[]>([]);

    const debounceRef = useRef<NodeJS.Timeout | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Show dropdown when focused AND (has query OR has results)
    const showDropdown = isFocused && query.trim().length > 0;

    // Debounced search
    const performSearch = useCallback(async (term: string) => {
        if (term.trim().length < 2) {
            setResults([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const searchTerm = `%${term.trim()}%`;

            // Run all queries in parallel
            const [quotesRes, brandsRes, agenciesRes, contactsRes, catalogRes] = await Promise.all([
                supabase
                    .from('quotes')
                    .select('id, quote_number, project_name, status, public_uuid')
                    .eq('user_id', user.id)
                    .or(`project_name.ilike.${searchTerm},quote_number.ilike.${searchTerm}`)
                    .order('created_at', { ascending: false })
                    .limit(MAX_PER_CATEGORY),

                supabase
                    .from('brands')
                    .select('id, name')
                    .eq('user_id', user.id)
                    .ilike('name', searchTerm)
                    .order('name')
                    .limit(MAX_PER_CATEGORY),

                supabase
                    .from('agencies')
                    .select('id, name')
                    .eq('user_id', user.id)
                    .ilike('name', searchTerm)
                    .order('name')
                    .limit(MAX_PER_CATEGORY),

                supabase
                    .from('contacts')
                    .select('id, name, email')
                    .eq('user_id', user.id)
                    .or(`name.ilike.${searchTerm},email.ilike.${searchTerm}`)
                    .order('name')
                    .limit(MAX_PER_CATEGORY),

                supabase
                    .from('item_templates')
                    .select('id, description, category, unit_price')
                    .eq('user_id', user.id)
                    .or(`description.ilike.${searchTerm},category.ilike.${searchTerm}`)
                    .order('description')
                    .limit(MAX_PER_CATEGORY),
            ]);

            const groups: SearchResultGroup[] = [];

            // Quotes
            if (quotesRes.data && quotesRes.data.length > 0) {
                const statusLabels: Record<string, string> = {
                    draft: 'Borrador',
                    sent: 'Enviada',
                    accepted: 'Aceptada',
                    rejected: 'Rechazada',
                };
                groups.push({
                    category: 'quote',
                    label: 'Cotizaciones',
                    results: (quotesRes.data as QuoteSearchRow[]).map((q): SearchResult => ({
                        id: q.id,
                        category: 'quote',
                        title: q.project_name || q.quote_number,
                        subtitle: `${q.quote_number} · ${statusLabels[q.status] || q.status}`,
                        href: `/dashboard/quotes/${q.id}/edit`,
                    })),
                });
            }

            // Brands
            if (brandsRes.data && brandsRes.data.length > 0) {
                groups.push({
                    category: 'brand',
                    label: 'Marcas',
                    results: (brandsRes.data as NameSearchRow[]).map((b): SearchResult => ({
                        id: b.id,
                        category: 'brand',
                        title: b.name,
                        subtitle: 'Marca',
                        href: `/directory/brand/${b.id}`,
                    })),
                });
            }

            // Agencies
            if (agenciesRes.data && agenciesRes.data.length > 0) {
                groups.push({
                    category: 'agency',
                    label: 'Agencias',
                    results: (agenciesRes.data as NameSearchRow[]).map((a): SearchResult => ({
                        id: a.id,
                        category: 'agency',
                        title: a.name,
                        subtitle: 'Agencia',
                        href: `/directory/agency/${a.id}`,
                    })),
                });
            }

            // Contacts
            if (contactsRes.data && contactsRes.data.length > 0) {
                groups.push({
                    category: 'contact',
                    label: 'Contactos',
                    results: (contactsRes.data as ContactSearchRow[]).map((c): SearchResult => ({
                        id: c.id,
                        category: 'contact',
                        title: c.name,
                        subtitle: c.email || 'Contacto',
                        href: `/directory/contact/${c.id}`,
                    })),
                });
            }

            // Catalog items
            if (catalogRes.data && catalogRes.data.length > 0) {
                groups.push({
                    category: 'catalog',
                    label: 'Catálogo',
                    results: (catalogRes.data as CatalogSearchRow[]).map((item): SearchResult => ({
                        id: item.id,
                        category: 'catalog',
                        title: item.description,
                        subtitle: item.category || 'Servicio',
                        href: '/catalog',
                    })),
                });
            }

            setResults(groups);
        } catch (err) {
            logger.error('Search error', { error: err });
            setResults([]);
        } finally {
            setIsSearching(false);
        }
    }, [supabase]);

    // Handle input change with debounce
    const handleQueryChange = useCallback((value: string) => {
        setQuery(value);

        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (value.trim().length < 2) {
            setResults([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);
        debounceRef.current = setTimeout(() => {
            performSearch(value);
        }, DEBOUNCE_MS);
    }, [performSearch]);

    // Navigate to result
    const handleSelectResult = useCallback((result: SearchResult) => {
        setQuery('');
        setResults([]);
        setIsFocused(false);
        inputRef.current?.blur();
        router.push(result.href);
    }, [router]);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Close on Escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isFocused) {
                setIsFocused(false);
                inputRef.current?.blur();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isFocused]);

    // Cleanup debounce timer
    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    const totalResults = results.reduce((sum, g) => sum + g.results.length, 0);

    return {
        query,
        handleQueryChange,
        isFocused,
        setIsFocused,
        showDropdown,
        isSearching,
        results,
        totalResults,
        handleSelectResult,
        containerRef,
        inputRef,
    };
}
