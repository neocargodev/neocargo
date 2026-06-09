'use client';

import { useSmoothScrollLogic } from './SmoothScroll.logic';
import type { SmoothScrollProps } from './SmoothScroll.types';

/**
 * Componente que inicializa Lenis para smooth scrolling en toda la aplicación.
 * Se debe montar una sola vez en el RootLayout.
 */
export function SmoothScroll({ enabled = true }: SmoothScrollProps) {
    useSmoothScrollLogic(enabled);
    return null;
}
