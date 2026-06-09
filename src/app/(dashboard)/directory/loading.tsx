import { Skeleton } from '@/components/ui/skeleton/Skeleton';

export default function DirectoryLoading() {
    return (
        <div className="flex flex-col gap-4 py-6">
            <Skeleton variant="rectangular" height="48px" />
            <Skeleton variant="rectangular" height="40px" />
            {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} variant="rectangular" height="64px" />
            ))}
        </div>
    );
}
