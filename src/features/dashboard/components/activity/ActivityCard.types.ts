
import type { DashboardActivityItem } from '@/features/dashboard/dashboard.types';

export type ActivityItem = DashboardActivityItem;

export interface ActivityCardProps {
    activities: ActivityItem[];
    isLoading?: boolean;
    forwardedRef?: React.RefObject<HTMLDivElement | null>;
    onClickActivity?: (item: ActivityItem) => void;
}
