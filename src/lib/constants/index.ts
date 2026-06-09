// Global constants (routes, statuses, etc.)
export const APP_ROUTES = {
    DASHBOARD: '/dashboard',
    LOGIN: '/login',
};

/** Default exchange rate GTQ/USD */
export const DEFAULT_EXCHANGE_RATE = 7.8;

/** Autosave debounce interval in milliseconds */
export const AUTOSAVE_INTERVAL_MS = 30_000;

/** Minimum Y-axis value for seasonality chart */
export const CHART_MIN_Y_AXIS = 100_000;

/** Default unit for quote items */
export const DEFAULT_ITEM_UNIT = 'unidad';

/** Available unit options for quote items */
export const UNIT_OPTIONS = [
    { value: 'unidad', label: 'unidad', labelPlural: 'unidades' },
    { value: 'día', label: 'día', labelPlural: 'días' },
    { value: 'hora', label: 'hora', labelPlural: 'horas' },
] as const;

/** WhatsApp template defaults (override from user settings when available) */
export const WHATSAPP_DEFAULTS = {
    senderName: 'Marco',
    companyName: 'Mac Estudios',
} as const;
