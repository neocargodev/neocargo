import { Skeleton } from '@/components/ui/skeleton/Skeleton';

export default function DashboardLoading() {
    return (
        <div className="flex flex-col gap-6 py-6">
            <Skeleton variant="rectangular" height="60px" />
            <div className="grid grid-cols-3 gap-4">
                <Skeleton variant="rectangular" height="120px" />
                <Skeleton variant="rectangular" height="120px" />
                <Skeleton variant="rectangular" height="120px" />
            </div>
            <Skeleton variant="rectangular" height="300px" />
        </div>
    );
}
