import type { QuoteStatus } from '@/features/quotes/quotes.types';
export type { QuoteStatus } from '@/features/quotes/quotes.types';

export interface QuoteListItem {
    id: string;
    public_uuid: string;
    quote_number: string;
    project_name: string;
    status: QuoteStatus;
    brand_name: string;
    agency_name: string | null;
    contact_name: string | null;
    currency: 'GTQ' | 'USD';
    total: number;
    total_final: number | null;
    opened_at: string | null;
    created_at: string;
}

export type QuoteStatusFilter = 'all' | QuoteStatus;

export interface QuotesSummary {
    all: number;
    draft: number;
    sent: number;
    opened: number;
    accepted: number;
    rejected: number;
}

export type SortKey = 'created_at' | 'quote_number' | 'project_name' | 'brand_name' | 'agency_name' | 'contact_name' | 'total' | 'status';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
    key: SortKey;
    direction: SortDirection;
}

export interface EntityFilter {
    type: 'brand' | 'agency' | 'contact';
    id: string;
}

export interface QuotesListProps {
    entityFilter?: EntityFilter;
    onNewQuote?: () => void;
}
