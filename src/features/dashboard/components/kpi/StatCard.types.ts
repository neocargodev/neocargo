import { LucideIcon } from 'lucide-react';

export type StatCardTone = 'emerald' | 'blue' | 'amber' | 'violet';

export interface StatCardProps {
    title: string;
    value: string;
    icon: LucideIcon;
    tone?: StatCardTone;
    trend?: number;
    isPositive?: boolean;
    variant?: 'main' | 'default';
    headerRight?: React.ReactNode;
    trendText?: string;
}
