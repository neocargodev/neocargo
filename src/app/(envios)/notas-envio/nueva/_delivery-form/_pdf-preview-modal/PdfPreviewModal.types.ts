import type { DeliveryNote } from '@/features/delivery-notes/delivery-notes.types';

export interface PdfPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    note: DeliveryNote;
}
