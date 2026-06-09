import { SortDirection } from './SortStepper.types';

export const useSortStepper = (
    direction: SortDirection | undefined,
    onSort: (direction: 'asc' | 'desc') => void
) => {
    const handleUpClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onSort('asc');
    };

    const handleDownClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onSort('desc');
    };

    return {
        handleUpClick,
        handleDownClick,
    };
};
