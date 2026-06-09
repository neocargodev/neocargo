// ── Motion animation definitions for client quote view ──

const EASE = [0.16, 1, 0.3, 1] as const;

export const pageVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
            delayChildren: 0.1,
        }
    }
} as const;

export const fadeUp = {
    hidden: { opacity: 0, y: 50, filter: 'blur(10px)' },
    visible: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: { duration: 1.2, ease: EASE }
    }
} as const;

export const scrollFadeUp = {
    offscreen: { opacity: 0, y: 50, filter: 'blur(10px)' },
    onscreen: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: { duration: 1.2, ease: EASE }
    }
} as const;

export const scaleUp = {
    hidden: { opacity: 0, scale: 0.95, filter: 'blur(10px)' },
    visible: {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        transition: { duration: 1.2, ease: EASE }
    }
} as const;

export const sectionAnim = {
    hidden: { opacity: 0, y: 40 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 1, ease: EASE }
    }
} as const;

export const scrollSectionAnim = {
    offscreen: { opacity: 0, y: 40 },
    onscreen: {
        opacity: 1,
        y: 0,
        transition: { duration: 1, ease: EASE, staggerChildren: 0.08 }
    }
} as const;

export const itemAnim = {
    hidden: { opacity: 0, x: -20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.8, ease: EASE }
    }
} as const;

export const scrollItemAnim = {
    offscreen: { opacity: 0, x: -20 },
    onscreen: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.8, ease: EASE }
    }
} as const;

export const totalSpringConfig = {
    bounce: 0,
    duration: 3000,
} as const;
