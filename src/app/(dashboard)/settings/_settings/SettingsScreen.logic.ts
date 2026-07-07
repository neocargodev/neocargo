import { useEffect, useState } from 'react';
import { useSettings } from '@/features/settings/useSettings';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import type { SettingsTab, CompanySettings, TaxSetting, NotificationPreference, TermsSettings } from './SettingsScreen.types';

const DEFAULT_COMPANY: CompanySettings = {
    name: 'NEOCARGO',
    address: 'Ciudad de Guatemala',
    phone: '+502 9999 - 9999',
    email: 'info@transneocargo.com',
    defaultCurrency: 'GTQ',
    logoUrl: null,
};

const DEFAULT_TAXES: TaxSetting[] = [
    { id: '1', name: 'IVA', rate: 12, type: 'percentage', active: true },
    { id: '2', name: 'Timbre de Prensa', rate: 0.5, type: 'percentage', active: true },
    { id: '3', name: 'Mark up', rate: 20, type: 'percentage', active: false },
    { id: '4', name: 'Imprevistos', rate: 5000, type: 'fixed', active: false },
];

const DEFAULT_NOTIFICATIONS: NotificationPreference[] = [
    { id: 'opened', label: 'Email cuando abren la cotización', enabled: true },
    { id: 'accepted', label: 'Email al aceptar cotización', enabled: true },
    { id: 'rejected', label: 'Email al rechazar cotización', enabled: true },
];

const DEFAULT_TERMS: TermsSettings = {
    content: 'Se realizan cambios hasta que agencia y cliente estén 100% satisfechos, siempre y cuando las solicitudes estén dentro del material filmado y según la propuesta aprobada.\n\nEste presupuesto tiene validez por 15 días, NO incluye cancelación por eventos políticos, climatológicos o de sanidad, lo cual generará gastos adicionales que serán asumidos por el cliente. Cancelación después de aprobación implica el pago de al menos el 30% de lo presupuestado.\n\nCualquier cosa no descrita en esta cotización, se cobrará por aparte. Se necesita la orden de producción al ser aprobado el proyecto.',
};

export function useSettingsScreen() {
    const supabase = useSupabase();
    const { settings, isLoading, isSaving, saveSettings } = useSettings();
    const [activeTab, setActiveTab] = useState<SettingsTab>('empresa');
    const [company, setCompany] = useState<CompanySettings>(DEFAULT_COMPANY);
    const [taxes, setTaxes] = useState<TaxSetting[]>(DEFAULT_TAXES);
    const [notifications, setNotifications] = useState<NotificationPreference[]>(DEFAULT_NOTIFICATIONS);
    const [terms, setTerms] = useState<TermsSettings>(DEFAULT_TERMS);
    useEffect(() => {
        const syncTimer = window.setTimeout(() => {
            setCompany({
                name: settings.company.name || '',
                address: settings.company.address || '',
                phone: settings.company.phone || '',
                email: settings.company.email || '',
                defaultCurrency: settings.company.defaultCurrency || 'GTQ',
                logoUrl: settings.company.logoUrl || null,
            });

            setTaxes((settings.taxes || []).map((tax, index) => ({
                id: String(index + 1),
                name: tax.name,
                rate: tax.rate,
                type: tax.type,
                active: tax.enabled,
            })));

            setNotifications([
                { id: 'opened', label: 'Email cuando abren la cotización', enabled: settings.notifications.email_on_opened },
                { id: 'accepted', label: 'Email al aceptar cotización', enabled: settings.notifications.email_on_accepted },
                { id: 'rejected', label: 'Email al rechazar cotización', enabled: settings.notifications.email_on_rejected },
            ]);

            setTerms({ content: settings.terms || '' });
        }, 0);

        return () => {
            window.clearTimeout(syncTimer);
        };
    }, [settings]);

    const updateCompanyField = (field: keyof CompanySettings, value: string) => {
        setCompany((prev) => ({ ...prev, [field]: value }));
    };

    const toggleTax = (id: string) => {
        setTaxes((prev) =>
            prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t))
        );
    };

    const updateTaxRate = (id: string, rate: number) => {
        setTaxes((prev) =>
            prev.map((t) => (t.id === id ? { ...t, rate } : t))
        );
    };

    const addTax = () => {
        setTaxes((prev) => [
            ...prev,
            {
                id: String(Date.now()),
                name: 'Nuevo impuesto',
                rate: 0,
                type: 'percentage',
                active: true,
            },
        ]);
    };

    const deleteTax = (id: string) => {
        setTaxes((prev) => prev.filter((t) => t.id !== id));
    };

    const updateTaxName = (id: string, name: string) => {
        setTaxes((prev) =>
            prev.map((t) => (t.id === id ? { ...t, name } : t))
        );
    };

    const toggleNotification = (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n))
        );
    };

    const updateTerms = (content: string) => {
        setTerms({ content });
    };

    const saveCurrentSettings = async () => {
        await saveSettings({
            company: {
                name: company.name,
                nit: '',
                address: company.address,
                phone: company.phone,
                email: company.email,
                defaultCurrency: company.defaultCurrency,
                logoUrl: company.logoUrl,
            },
            taxes: taxes.map((tax) => ({
                name: tax.name,
                rate: tax.rate,
                type: tax.type,
                enabled: tax.active,
            })),
            terms: terms.content,
            notifications: {
                email_on_opened: notifications.find((n) => n.id === 'opened')?.enabled ?? true,
                email_on_accepted: notifications.find((n) => n.id === 'accepted')?.enabled ?? true,
                email_on_rejected: notifications.find((n) => n.id === 'rejected')?.enabled ?? true,
            },
        });
    };

    return {
        activeTab,
        setActiveTab,
        company,
        updateCompanyField,
        taxes,
        toggleTax,
        updateTaxRate,
        addTax,
        deleteTax,
        updateTaxName,
        notifications,
        toggleNotification,
        terms,
        updateTerms,
        isLoading,
        isSaving,
        saveCurrentSettings,
    };
}
