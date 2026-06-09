import { clsx } from 'clsx';
import './Card.styles.css';
import type { CardProps } from './Card.types';

export function Card({
    children,
    className,
    hoverable = false,
    as: Tag = 'div',
}: CardProps) {
    return (
        <Tag
            className={clsx(
                'ui-card',
                hoverable && 'ui-card--hoverable',
                className,
            )}
        >
            {children}
        </Tag>
    );
}
