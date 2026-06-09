'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuoteEditorStore } from '@/stores/quote-editor.store';
import { useTemplates } from '@/features/templates/useTemplates';
import { useSettings } from '@/features/settings/useSettings';
import { showToast } from '@/components/ui/toast/Toast';
import { calculateFinancials } from '@/lib/utils/financials';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { getErrorMessage } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { QuoteSection, QuoteExtra, QuoteTax } from '@/features/quotes/quotes.types';

interface TemplateMeta {
    name: string;
    description: string;
    icon: string;
    color: string;
}

export function useTemplateEditorLogic(templateId?: string) {
    const router = useRouter();
    const store = useQuoteEditorStore();
    const { form } = store;
    const { addTemplate, updateTemplate } = useTemplates();
    const { settings, isLoading: isLoadingSettings } = useSettings();

    const [meta, setMeta] = useState<TemplateMeta>({
        name: '',
        description: '',
        icon: 'production',
        color: 'blue',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const initialLoadDone = useRef(false);

    // Reset form on mount, load template data if editing
    useEffect(() => {
        store.resetForm();

        if (templateId) {
            setIsLoading(true);
            const supabase = createClient();
            supabase
                .from('quote_templates')
                .select('id, name, description, data')
                .eq('id', templateId)
                .single()
                .then(({ data, error }) => {
                    if (error) {
                        showToast('error', 'No se pudo cargar el template');
                        setIsLoading(false);
                        return;
                    }

                    const templateData = data.data as {
                        sections?: QuoteSection[];
                        extras?: QuoteExtra[];
                        taxes?: QuoteTax[];
                        terms?: string;
                        meta?: { icon?: string; color?: string; categories?: string[]; usageCount?: number };
                    } | null;

                    setMeta({
                        name: data.name || '',
                        description: data.description || '',
                        icon: templateData?.meta?.icon || 'production',
                        color: templateData?.meta?.color || 'blue',
                    });

                    // Load sections/extras/taxes/terms into the quote editor store
                    if (templateData?.sections?.length) {
                        store.updateForm('sections', templateData.sections);
                    }
                    if (templateData?.extras) {
                        store.updateForm('extras', templateData.extras);
                    }
                    if (templateData?.taxes) {
                        store.updateForm('taxes', templateData.taxes);
                    }
                    if (templateData?.terms) {
                        store.updateForm('terms', templateData.terms);
                    }

                    initialLoadDone.current = true;
                    setIsLoading(false);
                });
        } else {
            initialLoadDone.current = true;
        }

        return () => {
            store.resetForm();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [templateId]);

    // Pre-fill terms from settings for new templates
    const defaultTermsAppliedRef = useRef(false);
    useEffect(() => {
        if (defaultTermsAppliedRef.current) return;
        if (isLoadingSettings) return;
        if (!templateId && !form.terms && settings.terms) {
            store.updateForm('terms', settings.terms);
            defaultTermsAppliedRef.current = true;
        }
    }, [isLoadingSettings, settings.terms, templateId, form.terms, store]);

    const updateMeta = useCallback(<K extends keyof TemplateMeta>(key: K, value: TemplateMeta[K]) => {
        setMeta(prev => ({ ...prev, [key]: value }));
    }, []);

    const financials = useMemo(
        () => calculateFinancials(form.sections, form.extras, form.taxes),
        [form.sections, form.extras, form.taxes]
    );

    const handleSave = async () => {
        if (!meta.name.trim()) {
            showToast('error', 'El nombre del template es obligatorio');
            return;
        }

        setIsSaving(true);

        try {
            // Get existing template to preserve usageCount/categories
            let existingMeta: Record<string, unknown> = {};
            if (templateId) {
                const supabase = createClient();
                const { data } = await supabase
                    .from('quote_templates')
                    .select('data')
                    .eq('id', templateId)
                    .single();
                existingMeta = (data?.data as Record<string, unknown>)?.meta as Record<string, unknown> || {};
            }

            const templatePayload = {
                name: meta.name.trim(),
                description: meta.description.trim(),
                data: {
                    sections: form.sections,
                    extras: form.extras,
                    taxes: form.taxes,
                    terms: form.terms,
                    meta: {
                        icon: meta.icon,
                        color: meta.color,
                        categories: (existingMeta.categories as string[]) || [],
                        usageCount: (existingMeta.usageCount as number) || 0,
                    },
                },
            };

            if (templateId) {
                await updateTemplate(templateId, templatePayload);
            } else {
                await addTemplate(templatePayload);
            }

            router.push('/templates');
        } catch (err) {
            showToast('error', 'Error al guardar: ' + getErrorMessage(err));
        } finally {
            setIsSaving(false);
        }
    };

    return {
        meta,
        updateMeta,
        form,
        store,
        financials,
        isLoading,
        isSaving,
        isEditing: !!templateId,
        handleSave,
        formatAmount: (amount: number) => formatCurrency(amount, 'GTQ'),
    };
}
