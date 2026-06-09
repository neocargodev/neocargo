export type SortDirection = 'asc' | 'desc' | null;

export interface SortStepperProps {
    direction?: SortDirection;
    onSort: (direction: 'asc' | 'desc') => void;
    className?: string;
}
