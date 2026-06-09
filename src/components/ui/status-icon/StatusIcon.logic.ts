import {
    CheckCircle2,
    Eye,
    Send,
    XCircle,
    Clock,
    Settings2
} from 'lucide-react';
import type { DashboardActivityStatus } from '@/features/dashboard/dashboard.types';

/**
 * Mapea el string del estado al componente Lucide correspondiente.
 */
export function getStatusIcon(status: DashboardActivityStatus) {
    switch (status) {
        case 'accepted':
            return CheckCircle2;
        case 'rejected':
            return XCircle;
        case 'sent':
            return Send;
        case 'opened':
        case 'viewed':
            return Eye;
        case 'negotiated':
            return Settings2;
        default:
            return Clock;
    }
}
