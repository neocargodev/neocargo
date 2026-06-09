export interface GlassPanelProps {
    children: React.ReactNode;
    className?: string;
    /** HTML element to render */
    as?: 'div' | 'article' | 'section' | 'aside';
}
