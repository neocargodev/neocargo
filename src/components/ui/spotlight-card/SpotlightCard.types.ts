export interface SpotlightCardProps {
    children: React.ReactNode;
    className?: string;
    /** HTML element to render */
    as?: 'div' | 'article' | 'section' | 'aside';
    /** Padding to apply to the content area (default: applies standard padding) */
    noPadding?: boolean;
}
