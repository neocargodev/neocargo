import { ElementType, MouseEvent } from 'react';

export interface IconButtonProps {
    /**
     * El ícono de Lucide-react o cualquier componente que devuelva SVG.
     */
    icon: ElementType;

    /**
     * Variante visual del botón.
     * `default` para neutral (copiar, editar).
     * `danger` para destructivo (eliminar, borrar).
     */
    variant?: 'default' | 'danger';

    /**
     * Tamaño del botón.
     */
    size?: 'sm' | 'md' | 'lg';

    /**
     * Función que se ejecuta al hacer clic.
     */
    onClick?: (e: MouseEvent<HTMLButtonElement>) => void;

    /**
     * Texto visible en hover y tooltip nativo.
     */
    title?: string;

    /**
     * Texto para lectores de pantalla. Si no se pasa, utiliza `title`.
     */
    ariaLabel?: string;

    /**
     * Clases CSS extras.
     */
    className?: string;

    /**
     * Estado inhabilitado.
     */
    disabled?: boolean;
}
