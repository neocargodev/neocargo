import type { ClientQuoteAdjustment } from '@/features/quotes/quotes.types';
import type { PdfQuoteData } from '@/features/quotes/components/pdf-quote/PdfQuote';

export interface QuoteActionsProps {
    quoteId: string;
    subtotal: number;
    total: number;
    quote: PdfQuoteData;
    currency: 'GTQ' | 'USD';
    exchangeRate: number;
    extras: ClientQuoteAdjustment[];
    taxes: ClientQuoteAdjustment[];
    status: string;
    allowClientApproval?: boolean;
    showAgencyCommission?: boolean;
}

export interface MagneticButtonProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    disabled?: boolean;
}
