import type { Variants } from 'motion/react';

export const menuVariants: Variants = {
    closed: {
        opacity: 0,
        y: -4,
        scale: 0.98,
        transition: {
            duration: 0.15,
            ease: [0.4, 0, 0.2, 1] // easeOut
        },
        transitionEnd: {
            display: "none"
        }
    },
    open: {
        display: "flex",
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.15,
            ease: [0.4, 0, 0.2, 1] // easeOut
        }
    }
};

export const chevronVariants: Variants = {
    closed: { rotate: 0 },
    open: { rotate: 180 }
};
