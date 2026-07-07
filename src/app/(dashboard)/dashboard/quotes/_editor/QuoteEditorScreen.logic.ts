import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

import { showToast } from '@/components/ui/toast/Toast';
import { useQuoteEditorStore } from '@/stores/quote-editor.store';
import { useBrands, useAgencies, useContacts } from '@/features/directory/useEntities';
import { useSettings } from '@/features/settings/useSettings';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { calculateFinancials } from '@/lib/utils/financials';
import { getErrorMessage } from '@/lib/utils';
import { WHATSAPP_DEFAULTS, AUTOSAVE_INTERVAL_MS } from '@/lib/constants';

import type { QuoteFormData } from '@/features/quotes/quotes.types';
import type { PdfQuoteData } from '@/features/quotes/components/pdf-quote/PdfQuote';

export function getCurrencySymbol(currency: QuoteFormData['currency']): string {
    return currency === 'USD' ? '$' : 'Q';
}

export function formatQuoteAmount(amount: number, currency: QuoteFormData['currency']): string {
    return formatCurrency(amount, currency);
}

export function getGrandTotalParts(amount: number, currency: QuoteFormData['currency']) {
    const locale = currency === 'USD' ? 'en-US' : 'es-GT';
    const parts = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).formatToParts(amount);

    const symbol = parts.find((part) => part.type === 'currency')?.value ?? getCurrencySymbol(currency);
    const integer = parts
        .filter((part) => part.type === 'integer' || part.type === 'group')
        .map((part) => part.value)
        .join('');
    const decimalSeparator = parts.find((part) => part.type === 'decimal')?.value ?? '.';
    const fraction = parts.find((part) => part.type === 'fraction')?.value ?? '00';

    return { symbol, integer, decimalSeparator, fraction };
}

export function useQuoteEditorLogic(quoteId?: string, readOnly = false) {
    const store = useQuoteEditorStore();
    const { form } = store;
    const { loadQuote, resetForm, loadTemplate, saveQuote } = store;
    const searchParams = useSearchParams();
    const templateId = searchParams.get('templateId');

    // ─── Autosave ───
    const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);
    const lastSavedRef = useRef<string>('');
    const isInitialLoadRef = useRef(true);
    const defaultsAppliedRef = useRef(false);

    useEffect(() => {
        defaultsAppliedRef.current = false;

        if (quoteId) {
            loadQuote(quoteId);
        } else {
            resetForm();
        }
        isInitialLoadRef.current = true;
        return () => {
            defaultsAppliedRef.current = false;
            resetForm();
            if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        };
    }, [quoteId, loadQuote, resetForm]);

    useEffect(() => {
        if (templateId) {
            loadTemplate(templateId);
        }
    }, [templateId, loadTemplate]);

    // Autosave: cada vez que form cambia, programar autoguardado a 30s
    useEffect(() => {
        // No autoguardar durante la carga inicial
        if (isInitialLoadRef.current) {
            isInitialLoadRef.current = false;
            lastSavedRef.current = JSON.stringify(form);
            return;
        }

        // No autoguardar en modo solo lectura
        if (readOnly) return;

        // Para cotizaciones nuevas (sin id), solo autoguardar si hay datos significativos
        if (!form.id) {
            const hasSignificantData = form.projectName.trim() !== '' ||
                form.brand !== null ||
                form.sections.some(s =>
                    s.mode === 'global' ? s.globalPrice > 0 :
                        s.items.some(i => i.name.trim() !== '' || i.price > 0)
                );
            if (!hasSignificantData) return;
        }

        // Cancelar timer anterior
        if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

        autosaveTimerRef.current = setTimeout(async () => {
            const currentState = JSON.stringify(form);
            if (currentState === lastSavedRef.current) return; // Sin cambios

            // Preserve the current status — never regress a sent/opened quote back to draft
            const statusToAutosave = form.status || 'draft';
            const result = await saveQuote(statusToAutosave);
            if (result.success) {
                lastSavedRef.current = currentState;
                showToast('info', 'Autoguardado ✓');
            }
        }, AUTOSAVE_INTERVAL_MS);

        return () => {
            if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        };
    }, [form, readOnly, saveQuote]);

    // Entity hooks
    const { data: brands, isLoading: loadingBrands, createEntity: createBrand } = useBrands();
    const { data: agencies, isLoading: loadingAgencies, createEntity: createAgency } = useAgencies();
    const { data: contacts, isLoading: loadingContacts, createEntity: createContact } = useContacts();

    // Settings (company info + default terms)
    const { settings, isLoading: isLoadingSettings } = useSettings();

    // Pre-fill terms and taxes from settings when creating a new quote
    useEffect(() => {
        if (defaultsAppliedRef.current) return;
        if (isLoadingSettings) return;
        if (quoteId) return; // Only apply for new quotes

        let applied = false;

        // Apply default terms
        if (!form.terms && settings.terms) {
            store.updateForm('terms', settings.terms);
            applied = true;
        }

        // Apply default taxes from settings
        if (settings.taxes && settings.taxes.length > 0) {
            const settingsTaxes = settings.taxes
                .filter(t => t.enabled)
                .map(t => ({
                    id: crypto.randomUUID(),
                    name: t.name,
                    type: t.type,
                    value: t.rate,
                }));
            if (settingsTaxes.length > 0) {
                store.updateForm('taxes', settingsTaxes);
                applied = true;
            }
        }

        if (applied) {
            defaultsAppliedRef.current = true;
        }
    }, [isLoadingSettings, settings.terms, settings.taxes, quoteId, form.terms, store]);

    // Map entities to select options
    const brandOptions = useMemo(() => brands.map(b => ({ value: b.id, label: b.name })), [brands]);
    const agencyOptions = useMemo(() => agencies.map(a => ({ value: a.id, label: a.name })), [agencies]);
    const contactOptions = useMemo(() => contacts.map(c => ({ value: c.id, label: c.name })), [contacts]);

    // Financial calculations (memoized for UI responsiveness)
    const financials = useMemo(
        () => calculateFinancials(form.sections, form.extras, form.taxes),
        [form.sections, form.extras, form.taxes]
    );

    const validateForm = (): string[] => {
        const errors: string[] = [];

        if (!form.brand) errors.push('Selecciona una marca/cliente');
        if (!form.projectName.trim()) errors.push('El nombre del proyecto es requerido');
        if (form.allowClientApproval && !form.accessCode.trim()) {
            errors.push('El código de acceso es obligatorio si la aprobación del cliente está activada');
        }

        const hasItems = form.sections.some(section => {
            if (section.mode === 'global') return section.globalPrice > 0;
            return section.items.some(item => item.name.trim() !== '' && item.price > 0);
        });
        if (!hasItems) errors.push('Agrega al menos un servicio con precio');

        return errors;
    };

    const handleSendQuote = async (viewType: 'agency' | 'client' = 'client'): Promise<{ success: boolean; defaultMessage?: string; quoteUrl?: string }> => {
        // Validate before sending
        const errors = validateForm();
        if (errors.length > 0) {
            showToast('warning', errors[0]);
            return { success: false };
        }

        const statusToSave = !form.status || form.status === 'draft' ? 'sent' : form.status;

        // Save current state before generating link
        const result = await saveQuote(statusToSave);
        if (!result.success) {
            const message = getErrorMessage(result.error);
            showToast('error', 'Error al enviar: ' + message);
            return { success: false };
        }

        if (form.status !== statusToSave) {
            store.updateForm('status', statusToSave);
        }

        const currentForm = useQuoteEditorStore.getState().form;
        const savedUuid = result.data?.public_uuid || currentForm.public_uuid;
        if (!savedUuid && !currentForm.quoteNumber) {
            showToast('error', 'No se pudo generar el link');
            return { success: false };
        }

        // Build the message with view type using clean quote number (e.g., 001-07-2026)
        const quoteNumber = currentForm.quoteNumber || '';
        const cleanQuoteNumber = quoteNumber.toUpperCase().startsWith('NEO-')
            ? quoteNumber.slice(4)
            : quoteNumber;
        const url = `${window.location.origin}/quote/${cleanQuoteNumber || savedUuid}?view=${viewType}`;
        const contactName = currentForm.contact?.name?.split(' ')[0] || '';
        const greeting = contactName ? `Hola ${contactName}` : 'Hola';
        const code = currentForm.accessCode;

        // TODO: Replace WHATSAPP_DEFAULTS with user settings from Supabase
        // when user_settings table is implemented
        const { senderName, companyName } = WHATSAPP_DEFAULTS;

        const messageParts = [
            `${greeting}, te saluda ${senderName} de ${companyName}.`,
            ``,
            `Te comparto la cotización para *${currentForm.projectName}*:`,
            `${url}`,
        ];

        if (code) {
            messageParts.push(``, `Contraseña de acceso: ${code}`);
        }

        messageParts.push(
            ``,
            `En el enlace podrás revisar el detalle completo. Si tienes alguna duda o comentario, quedo atento.`,
            ``,
            `Saludos cordiales.`,
        );

        const message = messageParts.join('\n');

        lastSavedRef.current = JSON.stringify(currentForm);

        return {
            success: true,
            defaultMessage: message,
            quoteUrl: url,
        };
    };

    const handleSaveDraft = async () => {
        // Preserve the current status — only use 'draft' for new/unsaved quotes
        const statusToSave = form.status || 'draft';
        const result = await saveQuote(statusToSave);
        if (result.success) {
            lastSavedRef.current = JSON.stringify(useQuoteEditorStore.getState().form);
            showToast('success', 'Cotización guardada');
            // Redirect to view mode after saving
            const savedForm = useQuoteEditorStore.getState().form;
            if (savedForm.id) {
                window.location.href = `/dashboard/quotes/${savedForm.id}`;
            }
        } else {
            const message = getErrorMessage(result.error);
            showToast('error', 'Error al guardar: ' + message);
        }
    };

    const handleDownload = async (format: 'pdf' | 'excel', viewType: 'agency' | 'client' = 'client') => {
        try {
            const showAgencyCommission = viewType === 'agency';
            const quoteNumber = form.quoteNumber || '';
            const cleanQuoteNumber = quoteNumber.toUpperCase().startsWith('NEO-')
                ? quoteNumber.slice(4)
                : quoteNumber;
            const clientUrl = `${window.location.origin}/quote/${cleanQuoteNumber || form.public_uuid || ''}?view=${viewType}`;

            const quoteAdapter: PdfQuoteData = {
                quote_number: form.quoteNumber || 'Borrador',
                project_name: form.projectName,
                project_description: form.description,
                created_at: new Date().toISOString(),
                currency: form.currency,
                subtotal: financials.subtotal,
                total: financials.grandTotal,
                brand_name: form.brand?.name || '',
                agency_name: form.agency?.name || '',
                contact_name: form.contact?.name || '',
                company_info: settings.company || { name: 'Agencia' },
                data: {
                    sections: form.sections,
                    extras: form.extras,
                    taxes: form.taxes,
                    terms: form.terms,
                }
            };

            if (format === 'excel') {
                const { generateQuoteExcel } = await import('@/lib/excel/generateQuoteExcel');
                await generateQuoteExcel(quoteAdapter, clientUrl, showAgencyCommission);
            }

            if (format === 'pdf') {
                const { pdf } = await import('@react-pdf/renderer');
                const { generateQRDataUrl } = await import('@/lib/utils/qrcode');
                const qrBase64 = clientUrl ? await generateQRDataUrl(clientUrl) : '';

                const ReactMod = await import('react');
                const { PdfQuote } = await import('@/features/quotes/components/pdf-quote/PdfQuote');

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const element = ReactMod.createElement(PdfQuote, { quote: quoteAdapter, qrBase64, showAgencyCommission }) as any;
                const blob = await pdf(element).toBlob();
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `Cotizacion_${quoteAdapter.quote_number}.pdf`;
                link.click();
                URL.revokeObjectURL(link.href);
            }
        } catch (e) {
            console.error(e);
            showToast('error', 'Error al generar el archivo');
        }
    };

    return {
        ...store,
        financials,
        handleSaveDraft,
        handleSendQuote,
        handleDownload,
        companySettings: settings.company,
        isLoadingSettings,
        options: {
            brands: brandOptions,
            agencies: agencyOptions,
            contacts: contactOptions
        },
        isLoadingEntities: loadingBrands || loadingAgencies || loadingContacts,
        createBrand,
        createAgency,
        createContact
    };
}
