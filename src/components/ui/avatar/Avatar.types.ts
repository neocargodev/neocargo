export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps {
    /** URL de la imagen del avatar */
    src?: string;
    /** Nombre para generar las iniciales de fallback */
    name?: string;
    /** Tamaño del avatar: sm (32px), md (40px), lg (48px), xl (120px) */
    size?: AvatarSize;
    /** Clases adicionales */
    className?: string;
    /** Click handler */
    onClick?: () => void;
}
