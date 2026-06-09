import { ReactNode } from 'react';

export interface HeaderProps {
    className?: string;
}

export interface HeaderSlotProps {
    children?: ReactNode;
}

export interface HeaderConfig {
    title?: string;
    leftSlot?: ReactNode;
    centerSlot?: ReactNode;
    rightSlot?: ReactNode;
}
