export interface TrashQuoteItem {
    id: string;
    quote_number: string;
    project_name: string;
    status: 'draft' | 'sent' | 'accepted' | 'rejected';
    brand_name: string;
    agency_name: string | null;
    contact_name: string | null;
    currency: 'GTQ' | 'USD';
    total: number;
    total_final: number | null;
    created_at: string;
    deleted_at: string;
}
