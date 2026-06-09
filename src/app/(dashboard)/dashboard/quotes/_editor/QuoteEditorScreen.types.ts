export interface QuoteEditorScreenProps {
    /** Optional quote ID for editing an existing quote */
    quoteId?: string;
    /** When true, all inputs are disabled and mutation actions are hidden */
    readOnly?: boolean;
}
