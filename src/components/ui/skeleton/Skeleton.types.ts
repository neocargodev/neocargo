export interface SkeletonProps {
    /** Width in px or CSS value. Default: '100%' */
    width?: string | number;
    /** Height in px or CSS value. Default: '16px' */
    height?: string | number;
    /** Border radius. Default: '8px' */
    borderRadius?: string | number;
    /** Variant for common shapes */
    variant?: 'text' | 'circular' | 'rectangular' | 'card';
    /** Number of text lines (only for variant='text') */
    lines?: number;
    /** Additional class name */
    className?: string;
}
