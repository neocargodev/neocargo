import type { ClientQuoteSection, ClientQuoteAdjustment } from '@/features/quotes/quotes.types';

export interface QuoteHeaderProps {
    projectName: string;
    description?: string;
    quoteNumber: string;
    createdAt: string;
    brandName?: string;
    agencyName?: string;
    contactName?: string;
}

export interface QuoteBodyProps {
    sections: ClientQuoteSection[];
}

export interface QuoteActionsProps {
    quoteId: string;
    subtotal: number;
    total: number;
    currency: 'GTQ' | 'USD';
    exchangeRate: number;
    extras: ClientQuoteAdjustment[];
    taxes: ClientQuoteAdjustment[];
    status: string;
    notes?: string;
}
