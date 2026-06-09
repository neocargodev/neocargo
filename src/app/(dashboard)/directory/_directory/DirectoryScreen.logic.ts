import { useState, useEffect } from 'react';
import { useDirectory, DirectorySegment } from '@/features/directory';
import { useHeaderStore } from '@/stores/header.store';

/**
 * Hook that encapsulates all DirectoryScreen logic.
 */
export function useDirectoryScreenLogic() {
    const { resetHeader } = useHeaderStore();
    const [search, setSearch] = useState('');
    const [activeSegment, setActiveSegment] = useState<DirectorySegment>('todos');

    const { items, isLoading, error, refresh } = useDirectory(activeSegment, search);

    useEffect(() => {
        return () => resetHeader();
    }, [resetHeader]);

    const handleSegmentChange = (segment: DirectorySegment) => {
        setActiveSegment(segment);
    };

    return {
        search,
        setSearch,
        activeSegment,
        handleSegmentChange,
        items,
        isLoading,
        error,
        refresh,
    };
}
