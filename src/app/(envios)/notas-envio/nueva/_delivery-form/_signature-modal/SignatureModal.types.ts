export interface SignatureModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSaveSignature: (signatureDataUrl: string) => void;
    title: string;
    initialSignature?: string | null;
}
