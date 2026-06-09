import { useSkeletonLogic } from './Skeleton.logic';
import type { SkeletonProps } from './Skeleton.types';
import './Skeleton.styles.css';

/**
 * Skeleton loading placeholder with shimmer animation.
 * Uses design system fill tokens for consistent appearance.
 */
export function Skeleton(props: SkeletonProps) {
    const { style, lines } = useSkeletonLogic(props);

    if (lines > 1) {
        return (
            <div className={`skeleton-group ${props.className || ''}`}>
                {Array.from({ length: lines }).map((_, i) => (
                    <div key={i} className="skeleton" style={style} />
                ))}
            </div>
        );
    }

    return <div className={`skeleton ${props.className || ''}`} style={style} />;
}
