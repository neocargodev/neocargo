export interface AccessGateProps {
    onVerify: (code: string) => void;
    isLoading: boolean;
    error: string | null;
    requiresPassword?: boolean;
}
