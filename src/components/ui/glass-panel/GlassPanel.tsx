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
                backdropFilter: 'blur(4px)',
                WebkitBackdropFilter: 'blur(4px)',
                background: [
                    'radial-gradient(ellipse 120% 80% at 20% 100%, rgba(255, 0, 51, 0.12) 0%, transparent 60%)',
                    'radial-gradient(ellipse 80% 100% at 85% 10%, rgba(255, 0, 51, 0.08) 0%, transparent 50%)',
                    'linear-gradient(160deg, rgba(20, 5, 8, 0.85) 0%, rgba(8, 2, 4, 0.92) 100%)',
                ].join(', '),
                border: '1px solid rgba(255, 0, 51, 0.15)',
                boxShadow: '0 0 80px rgba(255, 0, 51, 0.12), 0 25px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
            }}
        >
            {children}
        </Tag>
    );
}
