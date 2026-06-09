export interface SelectLevel1Option {
    value: string;
    label: string;
    mobileLabel?: string;
}

export interface SelectLevel1Props {
    value: string;
    onChange: (value: string) => void;
    options: SelectLevel1Option[];
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}
