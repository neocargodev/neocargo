// ── Motion animation definitions for access gate ──

const EASE = [0.16, 1, 0.3, 1] as const;

export const brandEnter = {
    initial: { opacity: 0, x: -40 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 1.2, ease: EASE },
} as const;

export const formPanelEnter = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 1.2, delay: 0.15, ease: EASE },
} as const;

export const iconEnter = {
    initial: { scale: 0.8, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: { duration: 1, delay: 0.3, ease: EASE },
} as const;

export const titleEnter = {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: 1, delay: 0.4, ease: EASE },
} as const;

export const descEnter = {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: 1, delay: 0.5, ease: EASE },
} as const;

export const formEnter = {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: 1, delay: 0.6, ease: EASE },
} as const;
