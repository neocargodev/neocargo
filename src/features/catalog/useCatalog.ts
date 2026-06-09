'use client';

import { useCallback } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import { createScopedKey, getErrorMessage, useCachedResource } from '@/lib/utils';
import { validateCatalogItem } from '@/lib/utils/validation';

export interface CatalogItem {
    id: string;
    category: string;
    name: string;
    description: string | null;
    unit: string;
    price: number;
    currency: 'GTQ' | 'USD';
}

interface CatalogItemRow {
    id: string;
    category: string | null;
    name: string;
    description: string | null;
    unit: string | null;
    price: number | null;
    currency: 'GTQ' | 'USD';
}

export function useCatalog() {
    const supabase = useSupabase();

    const fetchItems = useCallback(async (): Promise<CatalogItem[]> => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión');

            const { data, error } = await supabase
                .from('item_templates')
                .select('*')
                .eq('user_id', user.id)
                .order('category')
                .order('name');

            if (error) throw error;
            return (data || []).map((item: CatalogItemRow) => ({
                id: item.id,
                category: item.category || 'General',
                name: item.name,
                description: item.description,
                unit: item.unit || 'día',
                price: Number(item.price || 0),
                currency: item.currency,
            }));
        } catch (err: unknown) {
            throw new Error(getErrorMessage(err));
        }
    }, [supabase]);

    const { data: items, isLoading, mutate } = useCachedResource<CatalogItem[]>(
        createScopedKey('catalog-items'),
        fetchItems
    );

    const addItem = async (payload: Omit<CatalogItem, 'id'>) => {
        const errors = validateCatalogItem(payload);
        if (errors.length > 0) {
            showToast('error', errors[0].message);
            return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { error } = await supabase.from('item_templates').insert({ ...payload, user_id: user.id });
        if (error) { showToast('error', error.message); return; }
        showToast('success', 'Servicio agregado');
        await mutate();
    };

    const updateItem = async (id: string, payload: Partial<CatalogItem>) => {
        const { error } = await supabase.from('item_templates').update(payload).eq('id', id);
        if (error) { showToast('error', error.message); return; }
        showToast('success', 'Servicio actualizado');
        await mutate();
    };

    const deleteItem = async (id: string) => {
        const { error } = await supabase.from('item_templates').delete().eq('id', id);
        if (error) { showToast('error', error.message); return; }
        showToast('success', 'Servicio eliminado');
        await mutate();
    };

    return { items: items ?? [], isLoading, addItem, updateItem, deleteItem, refresh: mutate };
}
