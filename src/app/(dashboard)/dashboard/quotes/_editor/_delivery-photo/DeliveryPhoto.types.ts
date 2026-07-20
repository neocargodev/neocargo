export interface DeliveryPhotoProps {
    quoteId: string;
    initialPhotoUrl: string | null;
    initialNotes?: string | null;
    onPhotoUploaded: (url: string | null) => void;
    onNotesUpdated?: (notes: string | null) => void;
}
