export type SettingsTab = 'empresa' | 'impuestos' | 'terminos' | 'notificaciones';

export interface CompanySettings {
    name: string;
    address: string;
    phone: string;
    email: string;
    defaultCurrency: 'GTQ' | 'USD';
    logoUrl: string | null;
}

export interface TaxSetting {
    id: string;
    name: string;
    rate: number;
    type: 'percentage' | 'fixed';
    active: boolean;
}

export interface NotificationPreference {
    id: string;
    label: string;
    enabled: boolean;
}

export interface TermsSettings {
    content: string;
}

export type SettingsScreenProps = Record<string, never>;
