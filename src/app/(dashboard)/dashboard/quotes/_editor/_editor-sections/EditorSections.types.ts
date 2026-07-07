import type { QuoteSection } from '@/features/quotes/quotes.types';

export interface SelectOption {
    value: string;
    label: string;
}

export interface EditorEntityOptions {
    brands: SelectOption[];
    agencies: SelectOption[];
    contacts: SelectOption[];
}

export interface EditorSectionsProps {
    readOnly?: boolean;
    hideHeaderCard?: boolean;
    projectName: string;
    description: string;
    shippingDate?: string;
    deliveryDate?: string;
    shippingAddress?: {
        department: string;
        municipality: string;
        zone?: string;
        details: string;
    };
    sections: QuoteSection[];
    options: EditorEntityOptions;
    selectedBrandId?: string;
    selectedBrandName?: string;
    selectedAgencyId?: string;
    selectedAgencyName?: string;
    selectedContactId?: string;
    selectedContactName?: string;
    isLoadingEntities: boolean;
    currencySymbol: string;
    formatAmount: (amount: number) => string;
    onSelectBrand: (id: string, label: string) => void;
    onSelectAgency: (id: string, label: string) => void;
    onSelectContact: (id: string, label: string) => void;
    onCreateBrand: (name: string) => Promise<void>;
    onCreateAgency: (name: string) => Promise<void>;
    onCreateContact: (name: string) => Promise<void>;
    onProjectNameChange: (value: string) => void;
    onDescriptionChange: (value: string) => void;
    onShippingDateChange?: (value: string) => void;
    onDeliveryDateChange?: (value: string) => void;
    onShippingAddressChange?: (value: { department: string; municipality: string; zone?: string; details: string }) => void;
    onAddSection: () => void;
    onDuplicateSection: (sectionId: string) => void;
    onRemoveSection: (sectionId: string) => void;
    onUpdateSectionName: (sectionId: string, value: string) => void;
    onUpdateSectionMode: (sectionId: string, mode: 'detailed' | 'global') => void;
    onUpdateGlobalPrice: (sectionId: string, value: number) => void;
    onAddItem: (sectionId: string) => void;
    onRemoveItem: (sectionId: string, itemId: string) => void;
    onUpdateItemName: (sectionId: string, itemId: string, value: string) => void;
    onUpdateItemQty: (sectionId: string, itemId: string, value: number) => void;
    onUpdateItemPrice: (sectionId: string, itemId: string, value: number) => void;
    onUpdateItemUnit: (sectionId: string, itemId: string, value: string) => void;
}
