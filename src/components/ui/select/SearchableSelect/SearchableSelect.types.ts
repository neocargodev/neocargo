import { SelectOption } from '../Select.types';

export interface SearchableSelectProps {
    value: string;
    onChange: (value: string, label: string) => void;
    options: SelectOption[];
    placeholder?: string;
    className?: string;
    isLoading?: boolean;
    specialOption?: SelectOption;
    disabled?: boolean;
    required?: boolean;
    /** When true, shows a "Crear '{query}'" option when no exact match exists */
    creatable?: boolean;
    /** Called when user clicks "Crear". Should create the entity and call onChange with the new id/label. */
    onCreateNew?: (name: string) => Promise<void>;
    /** When true, allows writing free text directly and keeps the typed value */
    allowFreeText?: boolean;
}
