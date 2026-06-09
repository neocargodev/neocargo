import { Skeleton } from '@/components/ui/skeleton/Skeleton';

export default function QuotesLoading() {
    return (
        <div className="flex flex-col gap-4 py-6">
            <Skeleton variant="rectangular" height="48px" />
            <Skeleton variant="rectangular" height="40px" />
            {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} variant="rectangular" height="56px" />
            ))}
        </div>
    );
}
