'use client';

import { useCallback } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import { createScopedKey, getErrorMessage, useCachedResource } from '@/lib/utils';
import { QuoteSection, QuoteExtra, QuoteTax } from '@/features/quotes/quotes.types';

export interface QuoteTemplate {
    id: string;
    name: string;
    description: string | null;
    data: {
        sections: QuoteSection[];
        extras: QuoteExtra[];
        taxes: QuoteTax[];
        terms?: string;
        meta?: {
            icon?: string;
            color?: string;
            categories?: string[];
            usageCount?: number;
        };
    };
    created_at: string;
}

export function useTemplates() {
    const supabase = useSupabase();

    const fetchTemplates = useCallback(async (): Promise<QuoteTemplate[]> => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión');

            const { data, error } = await supabase
                .from('quote_templates')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return (data || []) as QuoteTemplate[];
        } catch (err: unknown) {
            throw new Error(getErrorMessage(err));
        }
    }, [supabase]);

    const { data: templates, isLoading, mutate } = useCachedResource<QuoteTemplate[]>(
        createScopedKey('quote-templates'),
        fetchTemplates
    );

    const addTemplate = async (payload: { name: string; description?: string; data: QuoteTemplate['data'] }) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { error } = await supabase.from('quote_templates').insert({ ...payload, user_id: user.id });
        if (error) { showToast('error', error.message); return; }
        showToast('success', 'Plantilla creada');
        await mutate();
    };

    const updateTemplate = async (id: string, payload: Partial<{ name: string; description: string; data: QuoteTemplate['data'] }>) => {
        const { error } = await supabase.from('quote_templates').update(payload).eq('id', id);
        if (error) { showToast('error', error.message); return; }
        showToast('success', 'Plantilla actualizada');
        await mutate();
    };

    const deleteTemplate = async (id: string) => {
        const { error } = await supabase.from('quote_templates').delete().eq('id', id);
        if (error) { showToast('error', error.message); return; }
        showToast('success', 'Plantilla eliminada');
        await mutate();
    };

    return { templates: templates ?? [], isLoading, addTemplate, updateTemplate, deleteTemplate, refresh: mutate };
}
