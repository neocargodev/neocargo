import { Transition } from 'motion/react';  // Asegúrate de tener la versión actual de Framer Motion

/**
 * Transición principal para el pill deslizante del sidebar.
 * - Duración: 0.4s (rápida y responsive, como en macOS sidebars modernos)
 * - Curva: [0.25, 0.46, 0.45, 0.94] → Muy común en Apple para transiciones suaves
 *   sin overshoot, deceleración elegante al final, feeling "silky premium".
 *   Alternativa si quieres más "iOS drawer feel": [0.32, 0.72, 0, 1]
 *   Ambas sin rebote ni pasarse de posición.
 */
export const sidebarPillTransition: Transition = {
    duration: 0.4,
    ease: [0.25, 0.46, 0.45, 0.94],
    // Si prefieres la más "decelerada" al final (como sheets/drawers recientes):
    // ease: [0.32, 0.72, 0, 1],
};

/**
 * Transición para fade in/out del pill o elementos relacionados.
 * Rápida (0.25s), con ease suave entrada + salida natural.
 * Sin parpadeo ni sensación barata.
 */
export const pillFadeTransition: Transition = {
    duration: 0.25,
    ease: [0.2, 0.8, 0.4, 1.0],  // Entrada ligera, salida fuerte pero limpia
    // Alternativa aún más Apple: [0.0, 0.0, 0.2, 1.0] (casi linear al inicio)
};

/**
 * Variantes para iconos dentro del sidebar (hover y press).
 * - Hover: scale sutil + spring muy amortiguado (damping alto = cero rebote)
 * - Press: scale pequeño y rápido, sin elasticidad
 * Todo muy refinado, como botones/iconos en macOS o iOS.
 */
export const iconVariants = {
    initial: {
        scale: 1,
        y: 0,
        rotate: 0,
    },
    hover: {
        scale: 1.1,  // Sutil (1.1–1.12 max para no sentirse cartoon)
        transition: {
            type: 'spring',
            stiffness: 350,   // No muy alto para evitar "salto"
            damping: 30,      // Amortiguación alta → cero rebote visible
            mass: 1,
        },
    },
    press: {
        scale: 0.94,  // 0.94–0.95 se siente más natural que 0.9
        transition: {
            duration: 0.12,  // Muy corto, como taps en iOS
            ease: [0.3, 0, 0.7, 1.0],  // Rápida entrada, salida suave
        },
    },
};