export interface SelectOption {
    value: string;
    label: string;
    isSpecial?: boolean;
}

export interface SelectProps {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    className?: string;
    variant?: 'default' | 'pill' | 'field';
    width?: string | number;
    disabled?: boolean;
}
