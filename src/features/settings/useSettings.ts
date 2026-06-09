'use client';

import { useCallback, useState } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import { createScopedKey, getErrorMessage, useCachedResource } from '@/lib/utils';
import { validateSettings } from '@/lib/utils/validation';

export interface CompanySettings {
    name: string;
    nit: string;
    address: string;
    phone: string;
    email: string;
    defaultCurrency: 'GTQ' | 'USD';
    logoUrl: string | null;
}

export interface TaxSetting {
    name: string;
    rate: number;
    type: 'percentage' | 'fixed';
    enabled: boolean;
}

export interface NotificationSettings {
    email_on_opened: boolean;
    email_on_accepted: boolean;
    email_on_rejected: boolean;
}

export interface AppSettings {
    company: CompanySettings;
    taxes: TaxSetting[];
    terms: string;
    notifications: NotificationSettings;
}

const DEFAULT_SETTINGS: AppSettings = {
    company: { name: '', nit: '', address: '', phone: '', email: '', defaultCurrency: 'GTQ', logoUrl: null },
    taxes: [{ name: 'IVA', rate: 12, type: 'percentage', enabled: true }, { name: 'Timbre de Prensa', rate: 0.5, type: 'percentage', enabled: true }],
    terms: '',
    notifications: { email_on_opened: true, email_on_accepted: true, email_on_rejected: true }
};

export function useSettings() {
    const [isSaving, setIsSaving] = useState(false);
    const supabase = useSupabase();

    const fetchSettings = useCallback(async (): Promise<AppSettings> => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión');

            const { data, error } = await supabase
                .from('users')
                .select('settings')
                .eq('id', user.id)
                .single();

            if (error) throw error;
            if (data?.settings && Object.keys(data.settings).length > 0) {
                return {
                    company: { ...DEFAULT_SETTINGS.company, ...(data.settings.company || {}) },
                    taxes: data.settings.taxes || DEFAULT_SETTINGS.taxes,
                    terms: data.settings.terms ?? DEFAULT_SETTINGS.terms,
                    notifications: { ...DEFAULT_SETTINGS.notifications, ...(data.settings.notifications || {}) },
                };
            }

            return DEFAULT_SETTINGS;
        } catch (err: unknown) {
            throw new Error(getErrorMessage(err));
        }
    }, [supabase]);

    const { data: settings, isLoading, mutate } = useCachedResource<AppSettings>(
        createScopedKey('app-settings'),
        fetchSettings
    );

    const saveSettings = async (newSettings: AppSettings) => {
        setIsSaving(true);
        try {
            const errors = validateSettings({
                company: { name: newSettings.company.name },
                taxes: newSettings.taxes.map(tax => ({ name: tax.name, rate: tax.rate })),
            });
            if (errors.length > 0) {
                showToast('error', errors[0].message);
                return;
            }

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión');

            const { error } = await supabase
                .from('users')
                .update({ settings: newSettings })
                .eq('id', user.id);

            if (error) throw error;
            await mutate(newSettings, { revalidate: false });
            showToast('success', 'Configuración guardada');
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', message);
        } finally {
            setIsSaving(false);
        }
    };

    return { settings: settings ?? DEFAULT_SETTINGS, isLoading, isSaving, saveSettings, setSettings: mutate };
}
