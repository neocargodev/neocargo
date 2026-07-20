'use client';

import { create } from 'zustand';
import { QuoteFormData, QuoteSection, QuoteItem, QuoteExtra, QuoteTax, QuoteStatus } from '@/features/quotes/quotes.types';
import type { EditorQuoteRow as QuoteRow } from '@/features/quotes/quotes.types';
import { createClient } from '@/lib/supabase/client';
import { calculateFinancials, normalizeTaxes } from '@/lib/utils/financials';
import { validateQuoteForm } from '@/lib/utils/validation';
import { toQuoteStatus, toCurrency } from '@/lib/utils/normalize';
import { showToast } from '@/components/ui/toast/Toast';
import { unwrapJoin, getErrorMessage } from '@/lib/utils';
import { DEFAULT_EXCHANGE_RATE, DEFAULT_ITEM_UNIT, UNIT_OPTIONS } from '@/lib/constants';

/** Typed result for saveQuote operations. */
interface SaveResult {
    success: boolean;
    data?: Record<string, unknown>;
    error?: string;
}

/** Valid unit values from UNIT_OPTIONS */
const VALID_UNITS = new Set<string>(UNIT_OPTIONS.map(o => o.value));

/** Normalize a single unit string to a valid UNIT_OPTIONS value */
function normalizeUnit(unit?: string): string {
    if (!unit) return DEFAULT_ITEM_UNIT;
    const trimmed = unit.trim().toLowerCase();
    // Exact match
    if (VALID_UNITS.has(trimmed)) return trimmed;
    // Common variants
    if (trimmed === 'días' || trimmed === 'dia' || trimmed === 'dias') return 'día';
    if (trimmed === 'horas') return 'hora';
    if (trimmed === 'unidades') return 'unidad';
    return DEFAULT_ITEM_UNIT;
}

/** Normalize all items' unit values within sections */
function normalizeSections(sections: QuoteSection[]): QuoteSection[] {
    return sections.map(section => ({
        ...section,
        items: section.items.map(item => ({
            ...item,
            unit: normalizeUnit(item.unit),
        })),
    }));
}

interface QuoteEditorState {
    form: QuoteFormData;
    loading: boolean;
    error: string | null;
    /** @internal Anti-concurrent-save mutex. Not for UI consumption. */
    _saveLock: boolean;

    // Actions
    updateForm: <K extends keyof QuoteFormData>(key: K, value: QuoteFormData[K]) => void;

    // Section Actions
    addSection: () => void;
    duplicateSection: (id: string) => void;
    removeSection: (id: string) => void;
    updateSection: (id: string, updates: Partial<QuoteSection>) => void;

    // Item Actions
    addItem: (sectionId: string) => void;
    removeItem: (sectionId: string, itemId: string) => void;
    updateItem: (sectionId: string, itemId: string, updates: Partial<QuoteItem>) => void;

    // Extra/Tax Actions
    addExtra: () => void;
    removeExtra: (id: string) => void;
    updateExtra: (id: string, updates: Partial<QuoteExtra>) => void;

    addTax: () => void;
    removeTax: (id: string) => void;
    updateTax: (id: string, updates: Partial<QuoteTax>) => void;

    // Persistence
    loadQuote: (quoteId: string) => Promise<void>;
    loadTemplate: (templateId: string) => Promise<void>;
    saveQuote: (status?: QuoteStatus) => Promise<SaveResult>;
    resetForm: () => void;
}

const uid = (): string =>
    typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : (([1e7] as unknown as string) + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c: string) =>
            (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16)
        );

const createInitialData = (): QuoteFormData => ({
    brand: null,
    agency: null,
    contact: null,
    projectName: '',
    description: '',
    currency: 'GTQ',
    exchangeRate: DEFAULT_EXCHANGE_RATE,
    accessCode: '',
    allowClientApproval: false,
    sections: [
        {
            id: uid(),
            name: 'Sección 1',
            mode: 'detailed',
            items: [{ id: uid(), name: '', qty: 1, price: 0, unit: DEFAULT_ITEM_UNIT }],
            globalPrice: 0,
        },
    ],
    extras: [],
    taxes: [{ id: uid(), name: 'IVA', type: 'percentage', value: 12 }, { id: uid(), name: 'Timbre de Prensa', type: 'percentage', value: 0.5 }],
    observations: '',
    terms: '',
    deliveryPhotoUrl: null,
    deliveryNotes: '',
    shippingDate: '',
    deliveryDate: '',
    shippingAddress: { department: '', municipality: '', zone: '', details: '' },
});

export const useQuoteEditorStore = create<QuoteEditorState>((set, get) => ({
    form: createInitialData(),
    loading: false,
    error: null,
    _saveLock: false,

    updateForm: (key, value) => set((state) => ({
        form: { ...state.form, [key]: value }
    })),

    addSection: () => set((state) => ({
        form: {
            ...state.form,
            sections: [
                ...state.form.sections,
                {
                    id: uid(),
                    name: `Sección ${state.form.sections.length + 1}`,
                    mode: 'detailed',
                    items: [{ id: uid(), name: '', qty: 1, price: 0, unit: DEFAULT_ITEM_UNIT }],
                    globalPrice: 0,
                },
            ]
        }
    })),

    duplicateSection: (id) => set((state) => {
        const source = state.form.sections.find((section) => section.id === id);
        if (!source) return state;

        const sourceIndex = state.form.sections.findIndex((section) => section.id === id);
        const duplicated: QuoteSection = {
            ...source,
            id: uid(),
            name: `${source.name || 'Sección'} (copia)`,
            items: source.items.map((item) => ({
                ...item,
                id: uid(),
            })),
        };

        const sections = [...state.form.sections];
        sections.splice(sourceIndex + 1, 0, duplicated);

        return {
            form: {
                ...state.form,
                sections,
            },
        };
    }),

    removeSection: (id) => set((state) => {
        if (state.form.sections.length <= 1) return state;
        return {
            form: {
                ...state.form,
                sections: state.form.sections.filter(s => s.id !== id)
            }
        };
    }),

    updateSection: (id, updates) => set((state) => ({
        form: {
            ...state.form,
            sections: state.form.sections.map(s => s.id === id ? { ...s, ...updates } : s)
        }
    })),

    addItem: (sectionId) => set((state) => ({
        form: {
            ...state.form,
            sections: state.form.sections.map(s => s.id === sectionId
                ? { ...s, items: [...s.items, { id: uid(), name: '', qty: 1, price: 0, unit: 'unidad' }] }
                : s
            )
        }
    })),

    removeItem: (sectionId, itemId) => set((state) => ({
        form: {
            ...state.form,
            sections: state.form.sections.map((section) => {
                if (section.id !== sectionId) return section;
                if (section.items.length <= 1) return section;
                return { ...section, items: section.items.filter((item) => item.id !== itemId) };
            })
        }
    })),

    updateItem: (sectionId, itemId, updates) => set((state) => ({
        form: {
            ...state.form,
            sections: state.form.sections.map(s => s.id === sectionId
                ? { ...s, items: s.items.map(i => i.id === itemId ? { ...i, ...updates } : i) }
                : s
            )
        }
    })),

    addExtra: () => set((state) => ({
        form: {
            ...state.form,
            extras: [...state.form.extras, { id: uid(), name: '', type: 'fixed', value: 0 }]
        }
    })),

    removeExtra: (id) => set((state) => ({
        form: {
            ...state.form,
            extras: state.form.extras.filter(e => e.id !== id)
        }
    })),

    updateExtra: (id, updates) => set((state) => ({
        form: {
            ...state.form,
            extras: state.form.extras.map(e => e.id === id ? { ...e, ...updates } : e)
        }
    })),

    addTax: () => set((state) => ({
        form: {
            ...state.form,
            taxes: [...state.form.taxes, { id: uid(), name: '', type: 'percentage', value: 0 }]
        }
    })),

    removeTax: (id) => set((state) => ({
        form: {
            ...state.form,
            taxes: state.form.taxes.filter(t => t.id !== id)
        }
    })),

    updateTax: (id, updates) => set((state) => ({
        form: {
            ...state.form,
            taxes: state.form.taxes.map(t => t.id === id ? { ...t, ...updates } : t)
        }
    })),

    resetForm: () => set({ form: createInitialData(), error: null, loading: false, _saveLock: false }),

    loadQuote: async (quoteId: string) => {
        set({ loading: true, error: null });
        try {
            const supabase = createClient();
            const { data, error } = await supabase
                .from('quotes')
                .select(`
                    id, quote_number, public_uuid, status, currency, exchange_rate,
                    subtotal, tax, total, notes, data, project_name, description, access_code,
                    brand_id, agency_id, contact_id, delivery_photo_url, delivery_notes,
                    brands (id, name),
                    agencies (id, name),
                    contacts (id, name)
                `)
                .eq('id', quoteId)
                .single();

            if (error) throw error;

            const q = data as QuoteRow;
            const quoteData = q.data;

            const brand = unwrapJoin(q.brands);
            const agency = unwrapJoin(q.agencies);
            const contact = unwrapJoin(q.contacts);

            set({
                loading: false,
                form: {
                    id: q.id,
                    public_uuid: q.public_uuid,
                    quoteNumber: q.quote_number,
                    status: toQuoteStatus(q.status),
                    brand: brand ? { id: brand.id, name: brand.name } : null,
                    agency: agency ? { id: agency.id, name: agency.name } : null,
                    contact: contact ? { id: contact.id, name: contact.name } : null,
                    projectName: q.project_name || '',
                    description: q.description || '',
                    currency: toCurrency(q.currency),
                    exchangeRate: Number(q.exchange_rate),
                    accessCode: q.access_code || '',
                    allowClientApproval: quoteData?.allowClientApproval ?? false,
                    sections: normalizeSections(quoteData?.sections || []),
                    extras: quoteData?.extras || [],
                    taxes: normalizeTaxes(quoteData?.taxes || []),
                    observations: q.notes || '',
                    terms: quoteData?.terms || '',
                    deliveryPhotoUrl: q.delivery_photo_url || null,
                    deliveryNotes: q.delivery_notes || '',
                    shippingDate: quoteData?.shippingDate || '',
                    deliveryDate: quoteData?.deliveryDate || '',
                    shippingAddress: quoteData?.shippingAddress || { department: '', municipality: '', zone: '', details: '' },
                }
            });
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            set({ error: message, loading: false });
        }
    },

    loadTemplate: async (templateId: string) => {
        set({ loading: true, error: null });
        try {
            const supabase = createClient();
            const { data, error } = await supabase
                .from('quote_templates')
                .select('id, data')
                .eq('id', templateId)
                .single();

            if (error) throw error;

            const templateData = data.data as { sections?: QuoteSection[]; extras?: QuoteExtra[]; taxes?: QuoteTax[]; terms?: string } | null;
            set((state) => ({
                loading: false,
                form: {
                    ...state.form,
                    sections: normalizeSections(templateData?.sections || state.form.sections),
                    extras: templateData?.extras || [],
                    taxes: normalizeTaxes(templateData?.taxes || state.form.taxes),
                    terms: templateData?.terms || state.form.terms,
                }
            }));
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            set({ error: message, loading: false });
        }
    },

    saveQuote: async (status: QuoteStatus = 'draft') => {
        if (get()._saveLock) return { success: false, error: 'Guardado en progreso' };
        set({ _saveLock: true });

        const { form } = get();
        set({ loading: true, error: null });

        try {
            const supabase = createClient();
            const errors = validateQuoteForm({ ...form, status });
            if (errors.length > 0) {
                showToast('error', errors[0].message);
                set({ loading: false });
                return { success: false, error: errors[0].message };
            }

            const { subtotal, taxesTotal, grandTotal } = calculateFinancials(
                form.sections, form.extras, form.taxes
            );

            // Get session info
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No estás autenticado');

            const payload = {
                project_name: form.projectName,
                description: form.description,
                access_code: form.accessCode || null,
                delivery_photo_url: form.deliveryPhotoUrl || null,
                delivery_notes: form.deliveryNotes || null,
                brand_id: form.brand?.id || null,
                agency_id: form.agency?.id || null,
                contact_id: form.contact?.id || null,
                status: status,
                currency: form.currency,
                exchange_rate: form.exchangeRate,
                subtotal: subtotal,
                tax: taxesTotal,
                total: grandTotal,
                total_base: 0, // Calculated by trigger calculate_total_base
                notes: form.observations,
                data: {
                    sections: form.sections,
                    extras: form.extras,
                    taxes: normalizeTaxes(form.taxes),
                    terms: form.terms,
                    allowClientApproval: form.allowClientApproval,
                    shippingDate: form.shippingDate || null,
                    deliveryDate: form.deliveryDate || null,
                    shippingAddress: form.shippingAddress || null,
                }
            };

            let savedQuote: Record<string, unknown>;

            if (form.id) {
                const { data, error } = await supabase
                    .from('quotes')
                    .update(payload)
                    .eq('id', form.id)
                    .select();

                if (error) throw error;
                savedQuote = data[0];
            } else {
                const { data: quoteNumber, error: fnError } = await supabase.rpc('generate_quote_number');
                if (fnError) throw fnError;

                const { data, error } = await supabase
                    .from('quotes')
                    .insert({
                        ...payload,
                        user_id: user.id,
                        quote_number: quoteNumber,
                    })
                    .select();

                if (error) throw error;
                savedQuote = data[0];
            }
            set({
                loading: false,
                form: {
                    ...form,
                    id: savedQuote.id as string,
                    public_uuid: savedQuote.public_uuid as string,
                    quoteNumber: savedQuote.quote_number as string
                }
            });
            return { success: true, data: savedQuote };
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            set({ error: message, loading: false });
            return { success: false, error: message };
        } finally {
            set({ _saveLock: false });
        }
    }
}));
