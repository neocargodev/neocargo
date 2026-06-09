
export interface BrandItem {
    name: string;
    amount: string;
}

export type BrandFilterType = 'brands' | 'agencies' | 'contacts';

export interface BrandsCardProps {
    brands: BrandItem[];
    agencies?: BrandItem[];
    contacts?: BrandItem[];
    isLoading?: boolean;
    forwardedRef?: React.RefObject<HTMLDivElement | null>;
}
