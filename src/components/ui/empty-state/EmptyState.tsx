import type { EmptyStateProps } from './EmptyState.types';
import './EmptyState.styles.css';

/**
 * EmptyState — shown when a list/view has no data.
 * Always includes icon, title, description, and optional CTA.
 */
export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    children,
    className = '',
}: EmptyStateProps) {
    return (
        <div className={`empty-state ${className}`}>
            <div className="empty-state__icon-wrap">
                <Icon size={32} />
            </div>
            <h3 className="empty-state__title">{title}</h3>
            <p className="empty-state__description">{description}</p>
            {actionLabel && onAction && (
                <button className="empty-state__action" onClick={onAction}>
                    {actionLabel}
                </button>
            )}
            {children}
        </div>
    );
}
