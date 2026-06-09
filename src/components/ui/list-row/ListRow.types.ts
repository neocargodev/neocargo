import { ReactNode } from 'react';

export interface ListRowProps {
    children: ReactNode;
    onClick?: () => void;
    className?: string;
    showBorder?: boolean;
}
