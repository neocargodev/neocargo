import type { CatalogItem } from '@/features/catalog/useCatalog';

export interface CatalogFormModalProps {
    open: boolean;
    mode: 'create' | 'edit';
    initialItem: CatalogItem | null;
    existingCategories: string[];
    onClose: () => void;
    onSubmit: (data: Omit<CatalogItem, 'id'>) => Promise<void>;
}
