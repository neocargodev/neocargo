import type { QuoteStatus } from '@/features/quotes/quotes.types';

export interface QuoteStatusBadgeProps {
    status: QuoteStatus;
    className?: string;
    /** When provided, the badge becomes an interactive dropdown to change status. */
    onStatusChange?: (status: QuoteStatus) => void;
}
