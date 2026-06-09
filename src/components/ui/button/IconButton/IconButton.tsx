import { clsx } from 'clsx';
import { IconButtonProps } from './IconButton.types';
import './IconButton.styles.css';

export function IconButton({
    icon: Icon,
    variant = 'default',
    size = 'md',
    onClick,
    title,
    ariaLabel,
    className,
    disabled = false
}: IconButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            aria-label={ariaLabel || title}
            disabled={disabled}
            className={clsx(
                'ui-icon-button',
                `ui-icon-button--${variant}`,
                `ui-icon-button--${size}`,
                className
            )}
        >
            <Icon className="ui-icon-button__icon" />
        </button>
    );
}
