import type { ClientQuoteSection, ClientQuoteAdjustment } from '@/features/quotes/quotes.types';

export interface PdfQuoteProps {
    quote: PdfQuoteData;
    qrBase64: string;
    /** When true, agency commission taxes are included in the output. Defaults to false. */
    showAgencyCommission?: boolean;
}

export interface PdfQuoteData {
    id?: string;
    quote_number: string;
    project_name: string;
    project_description?: string;
    description?: string;
    created_at: string;
    currency: string;
    subtotal: number;
    total: number;
    brand_name?: string;
    agency_name?: string;
    contact_name?: string;
    company_info?: {
        name?: string;
        address?: string;
        phone?: string;
        email?: string;
        logoUrl?: string | null;
    };
    data?: {
        sections?: ClientQuoteSection[];
        extras?: ClientQuoteAdjustment[];
        taxes?: (ClientQuoteAdjustment & { isAgencyCommission?: boolean })[];
        terms?: string;
        shippingDate?: string;
        deliveryDate?: string;
        shippingAddress?: {
            department: string;
            municipality: string;
            zone?: string;
            details: string;
        };
    };
    delivery_photo_url?: string | null;
}
