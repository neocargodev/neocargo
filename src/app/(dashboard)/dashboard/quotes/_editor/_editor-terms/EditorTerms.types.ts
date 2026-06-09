export interface EditorTermsProps {
    terms: string;
    readOnly?: boolean;
    onTermsChange: (value: string) => void;
}
