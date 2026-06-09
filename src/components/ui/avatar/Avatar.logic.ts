import { AvatarProps } from './Avatar.types';

export const useAvatarLogic = ({ name }: Pick<AvatarProps, 'name'>) => {
    /** 
     * Extrae las iniciales de un nombre (primera letra de las dos primeras palabras).
     * Reutilizado del patrón en BrandsCard.tsx
     */
    const getInitials = (userName?: string): string => {
        if (!userName) return '';

        return userName
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word[0]?.toUpperCase() || '')
            .join('');
    };

    const initials = getInitials(name);

    return {
        initials,
    };
};
