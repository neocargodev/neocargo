'use client';

import { useMemo, useCallback } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { createScopedKey, getErrorMessage, useCachedResource } from '@/lib/utils';
import { logger } from '@/lib/logger';
import { DirectorySegment } from './components/DirectoryHeader/DirectoryHeader.types';

export interface DirectoryItem {
    id: string;
    name: string;
    logo_url?: string | null;
    type: 'agencia' | 'marca' | 'contacto';
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    notes?: string | null;
    created_at: string;
}

interface AgencyRow {
    id: string;
    name: string;
    logo_url: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    created_at: string;
}

interface BrandRow {
    id: string;
    name: string;
    logo_url: string | null;
    notes: string | null;
    created_at: string;
}

interface ContactRow {
    id: string;
    name: string;
    logo_url: string | null;
    email: string | null;
    phone: string | null;
    notes: string | null;
    created_at: string;
}

export function useDirectory(activeSegment: DirectorySegment, searchQuery: string) {
    const supabase = useSupabase();

    const fetchDirectory = useCallback(async (): Promise<DirectoryItem[]> => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            let allItems: DirectoryItem[] = [];

            // Fetch Agencies
            if (activeSegment === 'todos' || activeSegment === 'agencias') {
                const { data, error: agencyError } = await supabase
                    .from('agencies')
                    .select('id, name, logo_url, email, phone, address, notes, created_at')
                    .eq('user_id', user.id);

                if (agencyError) throw agencyError;

                allItems = [...allItems, ...(data || []).map((item: AgencyRow) => ({
                    ...item,
                    type: 'agencia' as const
                }))];
            }

            // Fetch Brands
            if (activeSegment === 'todos' || activeSegment === 'marcas') {
                const { data, error: brandError } = await supabase
                    .from('brands')
                    .select('id, name, logo_url, notes, created_at')
                    .eq('user_id', user.id);

                if (brandError) throw brandError;

                allItems = [...allItems, ...(data || []).map((item: BrandRow) => ({
                    ...item,
                    type: 'marca' as const
                }))];
            }

            // Fetch Contacts
            if (activeSegment === 'todos' || activeSegment === 'contactos') {
                const { data, error: contactError } = await supabase
                    .from('contacts')
                    .select('id, name, logo_url, email, phone, notes, created_at')
                    .eq('user_id', user.id);

                if (contactError) throw contactError;

                allItems = [...allItems, ...(data || []).map((item: ContactRow) => ({
                    ...item,
                    type: 'contacto' as const
                }))];
            }

            // Sort by name
            allItems.sort((a, b) => a.name.localeCompare(b.name));

            return allItems;
        } catch (err: unknown) {
            logger.error('Error fetching directory', { error: err });
            throw new Error(getErrorMessage(err));
        }
    }, [activeSegment, supabase]);

    const { data: items, isLoading, error, mutate } = useCachedResource<DirectoryItem[]>(
        createScopedKey('directory', activeSegment),
        fetchDirectory
    );

    const filteredItems = useMemo(() => {
        const safeItems = items ?? [];
        if (!searchQuery) return items;
        const lowerQuery = searchQuery.toLowerCase();
        return safeItems.filter(item =>
            item.name.toLowerCase().includes(lowerQuery) ||
            item.email?.toLowerCase().includes(lowerQuery) ||
            item.phone?.toLowerCase().includes(lowerQuery)
        );
    }, [items, searchQuery]);

    return {
        items: filteredItems ?? [],
        isLoading,
        error,
        refresh: mutate
    };
}
