import { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface EmptyStateProps {
    /** Lucide icon to display */
    icon: LucideIcon;
    /** Main heading */
    title: string;
    /** Description text */
    description: string;
    /** CTA button text */
    actionLabel?: string;
    /** CTA click handler */
    onAction?: () => void;
    /** Optional custom content below description */
    children?: ReactNode;
    /** Additional class name */
    className?: string;
}
