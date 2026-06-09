import type { ClientQuoteSection } from '@/features/quotes/quotes.types';

export interface QuoteBodyProps {
    sections: ClientQuoteSection[];
    currency: 'GTQ' | 'USD';
    hideAmounts?: boolean;
}
