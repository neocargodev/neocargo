export interface QuoteModifier {
    id: string;
    name: string;
    type: 'percentage' | 'fixed';
    value: number;
}

export interface ModifierPreset {
    name: string;
    type: 'percentage' | 'fixed';
    value: number;
}

export interface ModifierListProps {
    title: string;
    baseLabel: string;
    baseAmount: number;
    itemNamePlaceholder: string;
    deleteItemTitle: string;
    currencySymbol: string;
    readOnly?: boolean;
    isExpanded: boolean;
    items: QuoteModifier[];
    presets?: ModifierPreset[];
    onToggleExpanded: () => void;
    onUpdateItem: (itemId: string, updates: Partial<QuoteModifier>) => void;
    onRemoveItem: (itemId: string) => void;
    onAddItem: (initialData?: ModifierPreset) => void;
    resolveAmount: (item: QuoteModifier) => number;
    formatAmount: (amount: number) => string;
}
