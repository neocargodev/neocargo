export interface EditorFooterProps {
    terms: string | null;
    readOnly?: boolean;
    onTermsChange: (terms: string) => void;
}
