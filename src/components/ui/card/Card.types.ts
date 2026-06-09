
export interface CardProps {
    children: React.ReactNode;
    className?: string;
    /** When true, applies hover shadow elevation */
    hoverable?: boolean;
    /** HTML element to render */
    as?: 'div' | 'article' | 'section' | 'aside';
}
