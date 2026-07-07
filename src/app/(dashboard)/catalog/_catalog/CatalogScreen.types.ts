import type { CatalogItem } from '@/features/catalog/useCatalog';

export interface CatalogCategory {
    name: string;
    icon: string;
    items: CatalogItem[];
}

export type CatalogScreenProps = Record<string, never>;
