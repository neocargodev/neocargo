'use client';

import { useNotificationDropdownLogic } from './NotificationDropdown.logic';
import type { NotificationDropdownProps, NotificationItem } from './NotificationDropdown.types';
import './NotificationDropdown.styles.css';

/**
 * NotificationDropdown — shows recent quote activity.
 * Phase 1: UI with passed-in data. Phase 2: connect to Supabase realtime.
 */
export function NotificationDropdown({
    open,
    onClose,
    notifications,
    onMarkAllRead,
    onClickNotification,
}: NotificationDropdownProps) {
    useNotificationDropdownLogic(open, onClose);

    if (!open) return null;

    return (
        <>
            <div className="notification-dropdown__backdrop" onClick={onClose} />
            <div className="notification-dropdown">
                <div className="notification-dropdown__header">
                    <span className="notification-dropdown__title">Notificaciones</span>
                    {onMarkAllRead && notifications.length > 0 && (
                        <button className="notification-dropdown__clear" onClick={onMarkAllRead}>
                            Limpiar
                        </button>
                    )}
                </div>
                <div className="notification-dropdown__list" data-lenis-prevent="true">
                    {notifications.length === 0 ? (
                        <div className="notification-dropdown__empty">
                            No hay notificaciones nuevas
                        </div>
                    ) : (
                        notifications.map((notif) => (
                            <NotificationItemRow
                                key={notif.id}
                                item={notif}
                                onClick={onClickNotification}
                            />
                        ))
                    )}
                </div>
            </div>
        </>
    );
}

function NotificationItemRow({ item, onClick }: { item: NotificationItem; onClick?: (item: NotificationItem) => void }) {
    return (
        <div
            className="notification-item"
            onClick={() => onClick?.(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') onClick?.(item); }}
        >
            {!item.read && (
                <div className="notification-item__unread-dot" />
            )}
            <div className="notification-item__content">
                <div className="notification-item__title">{item.title}</div>
                <div className="notification-item__desc">{item.description}</div>
            </div>
            <span className="notification-item__time">{item.time}</span>
        </div>
    );
}
