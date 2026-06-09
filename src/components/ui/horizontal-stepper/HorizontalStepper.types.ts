export interface HorizontalStepperProps {
    value: number;
    onChange: (val: number) => void;
    min?: number;
    max?: number;
    step?: number;
    theme?: 'default' | 'success' | 'info';
    className?: string;
}
