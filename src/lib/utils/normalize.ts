import type { QuoteStatus } from '@/features/quotes/quotes.types';

const QUOTE_STATUSES: readonly QuoteStatus[] = ['draft', 'sent', 'opened', 'accepted', 'rejected'];

export function toQuoteStatus(value: string): QuoteStatus {
    return QUOTE_STATUSES.includes(value as QuoteStatus) ? (value as QuoteStatus) : 'draft';
}

export function toCurrency(value: string): 'GTQ' | 'USD' {
    return value === 'USD' ? 'USD' : 'GTQ';
}
