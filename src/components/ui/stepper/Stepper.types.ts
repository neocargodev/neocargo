
export interface StepperProps {
    value: number;
    onChange: (val: number) => void;
    min?: number;
    step?: number;
    prefix?: string;
    suffix?: string;
    className?: string;
    align?: 'left' | 'center' | 'right';
}
