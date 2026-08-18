import type { DeliveryNote } from '@/features/delivery-notes/delivery-notes.types';

export interface SuccessModalProps {
    isOpen: boolean;
    note: DeliveryNote | null;
    onClose: () => void;
}
