import type { Variants } from 'motion/react';

export const expandCollapseVariants: Variants = {
    hidden: {
        height: 0,
        opacity: 0,
        overflow: 'hidden',
        transition: {
            height: { duration: 0.3, ease: [0.55, 0, 1, 0.45] }, // --ease-exit
            opacity: { duration: 0.2, ease: [0.55, 0, 1, 0.45] },
        },
    },
    visible: {
        height: 'auto',
        opacity: 1,
        transition: {
            height: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }, // --spring-smooth
            opacity: { duration: 0.3, ease: [0.16, 1, 0.3, 1], delay: 0.1 },
        },
        transitionEnd: {
            overflow: 'visible',
        },
    },
};
