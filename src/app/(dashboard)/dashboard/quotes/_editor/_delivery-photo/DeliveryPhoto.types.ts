export interface DeliveryPhotoProps {
    quoteId: string;
    initialPhotoUrl: string | null;
    onPhotoUploaded: (url: string | null) => void;
}
