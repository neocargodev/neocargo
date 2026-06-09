import type { DashboardActivityStatus } from '@/features/dashboard/dashboard.types';

export interface StatusIconProps {
    /** El estado a representar (mapeado desde dashboard.types) */
    status: DashboardActivityStatus;
    /** Clase CSS adicional opcional */
    className?: string;
    /** Tamaño del icono (Lucide) */
    size?: number;
}
