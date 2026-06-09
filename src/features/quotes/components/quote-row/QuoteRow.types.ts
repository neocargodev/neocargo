/**
 * Props for the QuoteRow UI component.
 * NOT to be confused with the QuoteRow data type in quotes.types.ts.
 */
import type { QuoteListItem, EntityFilter } from '@/features/quotes/components/quotes-list/QuotesList.types';

export interface QuoteRowProps {
    quote: QuoteListItem;
    entityFilter?: EntityFilter;
    onMutate?: () => void;
}
