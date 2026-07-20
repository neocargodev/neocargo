// ── Quote Editor Types ──

export interface QuoteEntity {
    id: string;
    name: string;
}

export interface QuoteItem {
    id: string;
    name: string;
    qty: number;
    price: number;
    unit: string;
}

export interface QuoteSection {
    id: string;
    name: string;
    mode: 'detailed' | 'global';
    items: QuoteItem[];
    globalPrice: number;
}

export interface QuoteExtra {
    id: string;
    name: string;
    type: 'percentage' | 'fixed';
    value: number;
}

export interface QuoteTax {
    id: string;
    name: string;
    type: 'percentage' | 'fixed';
    value: number;
    /** Flag for auto-added agency commission. Hidden in client view. */
    isAgencyCommission?: boolean;
}

export type QuoteStatus = 'draft' | 'sent' | 'opened' | 'accepted' | 'rejected';

// ── Client (public view) Types ──
// Looser versions of editor types reflecting what the public API actually returns.
// Do NOT merge with editor types — the editor requires `id: string` and `unit`.

export interface ClientQuoteItem {
    id?: string;
    name: string;
    qty: number;
    price: number;
    unit?: string;
}

export interface ClientQuoteSection {
    id?: string;
    name: string;
    mode: 'global' | 'detailed';
    globalPrice: number;
    items: ClientQuoteItem[];
}

export interface ClientQuoteAdjustment {
    id?: string;
    name: string;
    type: 'fixed' | 'percentage' | string;
    value: number;
    isAgencyCommission?: boolean;
}

export interface QuoteFormData {
    id?: string;
    public_uuid?: string;
    quoteNumber?: string;
    status?: QuoteStatus;
    brand: QuoteEntity | null;
    agency: QuoteEntity | null;
    contact: QuoteEntity | null;
    projectName: string;
    description: string;
    currency: 'GTQ' | 'USD';
    exchangeRate: number;
    accessCode: string;
    allowClientApproval: boolean;
    sections: QuoteSection[];
    extras: QuoteExtra[];
    taxes: QuoteTax[];
    observations: string;
    terms: string;
    deliveryPhotoUrl?: string | null;
    deliveryNotes?: string | null;
    shippingDate?: string;
    deliveryDate?: string;
    shippingAddress?: {
        department: string;
        municipality: string;
        zone?: string;
        details: string;
    };
}

// ── Canonical DB Row Types ──
// Single source of truth for the `quotes` table shape + Supabase join relations.
// Every consumer must use Pick<> aliases instead of local interfaces.

/** Shape returned by Supabase joins on brands / agencies / contacts. */
export interface QuoteJoinEntity {
    id: string;
    name: string;
}

/** Full row shape from the `quotes` table (with optional join relations). */
export interface QuoteRow {
    id: string;
    quote_number: string;
    public_uuid: string;
    status: string;
    currency: string;
    exchange_rate: number;
    subtotal: number;
    tax: number;
    total: number;
    total_final: number | null;
    total_base: number;
    notes: string | null;
    data: { 
        sections: QuoteSection[]; 
        extras: QuoteExtra[]; 
        taxes: QuoteTax[]; 
        terms?: string; 
        allowClientApproval?: boolean;
        shippingDate?: string;
        deliveryDate?: string;
        shippingAddress?: {
            department: string;
            municipality: string;
            zone?: string;
            details: string;
        };
    } | null;
    project_name: string;
    description: string | null;
    access_code: string | null;
    created_at: string;
    opened_at: string | null;
    responded_at: string | null;
    brand_id: string | null;
    agency_id: string | null;
    contact_id: string | null;
    brands: QuoteJoinEntity | QuoteJoinEntity[] | null;
    agencies: QuoteJoinEntity | QuoteJoinEntity[] | null;
    contacts: QuoteJoinEntity | QuoteJoinEntity[] | null;
    delivery_photo_url: string | null;
    delivery_notes: string | null;
}

/** Used by the quote editor store. */
export type EditorQuoteRow = Pick<QuoteRow,
    'id' | 'quote_number' | 'public_uuid' | 'status' | 'currency' | 'exchange_rate' |
    'subtotal' | 'tax' | 'total' | 'notes' | 'data' | 'project_name' | 'description' |
    'access_code' | 'brand_id' | 'agency_id' | 'contact_id' | 'brands' | 'agencies' | 'contacts' | 'delivery_photo_url' | 'delivery_notes'
>;

/** Used by the quotes list screen. */
export type QuotesListRow = Pick<QuoteRow,
    'id' | 'public_uuid' | 'quote_number' | 'project_name' | 'status' | 'currency' | 'total' | 'total_final' |
    'opened_at' | 'created_at' | 'brands' | 'agencies' | 'contacts'
>;

/** Shape returned by the Supabase join on user:user_id(settings). */
export interface QuoteUserJoin {
    settings: { company?: Record<string, unknown> } | null;
}

/** Used by the verify API route — needs all fields + user join. */
export type VerifyQuoteRow = QuoteRow & {
    user: QuoteUserJoin | QuoteUserJoin[] | null;
};

/** Used by the respond API route — minimal fields. */
export type RespondQuoteRow = Pick<QuoteRow, 'id' | 'status' | 'public_uuid' | 'access_code'>;

/** Used by the entity detail screen. */
export type EntityQuoteRow = Pick<QuoteRow,
    'id' | 'quote_number' | 'project_name' | 'status' | 'total' | 'total_final' |
    'currency' | 'created_at' | 'brands' | 'agencies' | 'contacts'
>;

/** Used by dashboard analytics hooks. */
export type DashboardQuoteRow = Pick<QuoteRow,
    'total_base' | 'responded_at' | 'created_at' | 'brands' | 'agencies' | 'contacts'
>;
