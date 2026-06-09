export interface NotificationItem {
    id: string;
    type: 'accepted' | 'viewed' | 'sent' | 'rejected';
    title: string;
    description: string;
    time: string;
    read: boolean;
    quoteId?: string;
}

export interface NotificationDropdownProps {
    open: boolean;
    onClose: () => void;
    notifications: NotificationItem[];
    onMarkAllRead?: () => void;
    onClickNotification?: (item: NotificationItem) => void;
}
