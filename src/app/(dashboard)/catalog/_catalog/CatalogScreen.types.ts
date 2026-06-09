export interface CatalogItem {
    id: string;
    name: string;
    price: number;
    unit: string;
    currency: 'GTQ' | 'USD';
    category: string;
}

export interface CatalogCategory {
    name: string;
    icon: string;
    items: CatalogItem[];
}

export type CatalogScreenProps = Record<string, never>;
