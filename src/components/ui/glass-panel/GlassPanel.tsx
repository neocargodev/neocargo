import { clsx } from 'clsx';
import './GlassPanel.styles.css';
import type { GlassPanelProps } from './GlassPanel.types';

/**
 * GlassPanel — Dark glassmorphism container with an organic,
 * asymmetric red glow. Use as a wrapper for any content that
 * needs the "dark red glass" treatment.
 *
 * All backdrop-filter / background values are inline (ERR-005).
 */
export function GlassPanel({
    children,
    className,
    as: Tag = 'div',
}: GlassPanelProps) {
    return (
        <Tag
            className={clsx('ui-glass-panel', className)}
            style={{
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                background: [
                    'radial-gradient(ellipse 120% 80% at 20% 100%, color-mix(in srgb, var(--primary) 10%, transparent) 0%, transparent 60%)',
                    'radial-gradient(ellipse 80% 100% at 85% 10%, color-mix(in srgb, var(--primary) 6%, transparent) 0%, transparent 50%)',
                    'linear-gradient(160deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
                ].join(', '),
                border: '1px solid color-mix(in srgb, var(--primary) 15%, var(--separator-opaque))',
                boxShadow: [
                    '0 0 80px color-mix(in srgb, var(--primary) 8%, transparent)',
                    'var(--box-shadow-primary)',
                    'inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                ].join(', '),
            }}
        >
            {children}
        </Tag>
    );
}
