export interface SegmentedOption<T extends string = string> {
    label: string;
    value: T;
}

export interface SegmentedControlProps<T extends string = string> {
    options: SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    className?: string;
    size?: 'md' | 'sm';
}
