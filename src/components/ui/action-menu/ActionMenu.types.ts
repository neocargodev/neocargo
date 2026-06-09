import type { LucideIcon } from 'lucide-react';

export interface ActionMenuOption {
    label: string;
    icon: LucideIcon;
    onClick: () => void;
    danger?: boolean;
}

export interface ActionMenuProps {
    options: ActionMenuOption[];
    className?: string;
    align?: 'left' | 'right';
}
