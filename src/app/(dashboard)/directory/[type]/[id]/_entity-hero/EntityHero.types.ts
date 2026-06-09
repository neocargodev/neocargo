export interface EntityHeroProps {
    entity: {
        id: string;
        name: string;
        logo_url?: string;
        email?: string;
        phone?: string;
        address?: string;
    };
    /** Entity type — determines avatar behavior (upload vs selector) */
    type: 'brand' | 'agency' | 'contact';
    typeLabel: string;
    /** Called after avatar is changed (receives new URL) */
    onAvatarChange?: (newUrl: string) => void;
    onEdit?: () => void;
    onDelete?: () => void;
    children?: React.ReactNode;
}
