import type { ListRowProps } from './ListRow.types';
import './ListRow.styles.css';


export const ListRow = ({
    children,
    onClick,
    className = '',
    showBorder = true
}: ListRowProps) => {
    const isClickable = !!onClick;

    return (
        <div
            className={`list-row ${showBorder ? 'list-row--bordered' : ''} ${isClickable ? 'list-row--clickable' : ''} ${className}`}
            onClick={onClick}
            role={isClickable ? 'button' : undefined}
            tabIndex={isClickable ? 0 : undefined}
            onKeyDown={isClickable ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick?.();
                }
            } : undefined}
        >
            {children}
        </div>
    );
};
