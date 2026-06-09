import { useLayoutEffect, RefObject } from 'react';
import gsap from 'gsap';
import { Variants } from 'motion/react';

/**
 * Luxury minimalist variants for Framer Motion
 */
export const statCardVariants: Variants = {
    hover: {
        y: -6,
        scale: 1.015,
        transition: {
            type: 'spring',
            stiffness: 300,
            damping: 25,
            restDelta: 0.001
        }
    },
    tap: {
        scale: 0.985,
        transition: {
            type: 'spring',
            stiffness: 400,
            damping: 30
        }
    }
};

export function useStatCardAnimation(
    valueRef: RefObject<HTMLParagraphElement | null>,
    value: string
) {
    useLayoutEffect(() => {
        if (!valueRef.current) return;

        const el = valueRef.current;
        const targetValString = value;
        // Extractive approach for currency/formatting
        const isCurrency = targetValString.startsWith('Q') || targetValString.includes('$');
        const isPercentage = targetValString.endsWith('%');
        const numericVal = parseFloat(targetValString.replace(/[^0-9.]/g, '')) || 0;

        // Reset to 0 initially
        el.textContent = isCurrency ? 'Q0' : isPercentage ? '0%' : '0';

        const ctx = gsap.context(() => {
            const obj = { val: 0 };
            gsap.to(obj, {
                val: numericVal,
                duration: 2,
                ease: 'power3.out',
                onUpdate: () => {
                    let formatted = isCurrency
                        ? `Q${Math.floor(obj.val).toLocaleString('es-GT')}`
                        : Math.floor(obj.val).toLocaleString('es-GT');

                    if (isPercentage) {
                        formatted += '%';
                    }

                    el.textContent = formatted;
                }
            });
        }, valueRef);

        return () => ctx.revert();
    }, [value, valueRef]);
}
