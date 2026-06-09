'use client';

import {
    CheckCircle2,
    Eye,
    Send,
    XCircle,
    Clock,
    Settings2,
    type LucideIcon,
} from 'lucide-react';
import type { StatusIconProps } from './StatusIcon.types';
import type { DashboardActivityStatus } from '@/features/dashboard/dashboard.types';
import './StatusIcon.styles.css';

const STATUS_ICONS: Record<DashboardActivityStatus, LucideIcon> = {
    accepted: CheckCircle2,
    rejected: XCircle,
    sent: Send,
    opened: Eye,
    viewed: Eye,
    negotiated: Settings2,
    aprobado: CheckCircle2,
    rechazado: XCircle,
    negotiation: Settings2,
    discovery: Clock,
};

/**
 * Átomo StatusIcon: Representa visualmente un estado (enviado, abierto, aceptado, etc.)
 * con un icono específico y un fondo circular/cuadrado suavizado.
 */
export function StatusIcon({ status, className = '', size = 14 }: StatusIconProps) {
    const IconComponent = STATUS_ICONS[status] ?? Clock;

    // Normalizamos status para el CSS (viewed -> opened)
    const cssStatus = status === 'viewed' ? 'opened' : status;

    return (
        <span className={`status-icon status-icon--${cssStatus} ${className}`}>
            <IconComponent size={size} strokeWidth={2.2} />
        </span>
    );
}
