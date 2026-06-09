import type { LucideIcon } from 'lucide-react';

export interface NavItem {
    id: string;
    path: string;
    icon: LucideIcon;
    label: string;
}

export interface SidebarProps {
    activePath?: string;
    showMobileNav?: boolean;
}
