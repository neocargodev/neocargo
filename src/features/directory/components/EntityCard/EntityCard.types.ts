import { DirectoryItem } from '../../useDirectory';

export interface EntityCardProps {
    item: DirectoryItem;
    onEdit?: (item: DirectoryItem) => void;
    onDelete?: (item: DirectoryItem) => void;
    isDimmed?: boolean;
    onItemHover?: () => void;
    onItemLeave?: () => void;
}
