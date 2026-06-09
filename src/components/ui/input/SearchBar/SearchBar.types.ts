import { ReactNode } from 'react';

export interface SearchBarProps {
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    className?: string;
    variant?: 'primary' | 'secondary';
    icon?: ReactNode;
    width?: string | number;
}
