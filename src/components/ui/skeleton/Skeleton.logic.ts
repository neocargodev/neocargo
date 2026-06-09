import type { SkeletonProps } from './Skeleton.types';

const VARIANT_STYLES: Record<string, { width: string; height: string; borderRadius: string }> = {
    text: { width: '100%', height: '14px', borderRadius: '6px' },
    circular: { width: '40px', height: '40px', borderRadius: '50%' },
    rectangular: { width: '100%', height: '120px', borderRadius: '12px' },
    card: { width: '100%', height: '200px', borderRadius: '16px' },
};

/**
 * Resolves final style values from props + variant defaults.
 */
export function useSkeletonLogic(props: SkeletonProps) {
    const { variant = 'text', width, height, borderRadius, lines = 1 } = props;
    const defaults = VARIANT_STYLES[variant] || VARIANT_STYLES.text;

    const style = {
        width: width ? (typeof width === 'number' ? `${width}px` : width) : defaults.width,
        height: height ? (typeof height === 'number' ? `${height}px` : height) : defaults.height,
        borderRadius: borderRadius
            ? (typeof borderRadius === 'number' ? `${borderRadius}px` : borderRadius)
            : defaults.borderRadius,
    };

    return { style, lines: variant === 'text' ? lines : 1 };
}
