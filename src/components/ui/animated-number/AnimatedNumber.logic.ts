import { useEffect, useRef } from 'react';
import type { MotionValue } from 'motion/react';

/**
 * Solo lógica para el AnimatedNumber (hooks, state handlers).
 */
export function useAnimatedNumberLogic(value: MotionValue<number>, format?: (val: number) => string) {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        // Initialize
        if (ref.current) {
            ref.current.textContent = format ? format(value.get()) : value.get().toFixed(0);
        }

        // Subscribe to updates
        const unsubscribe = value.on('change', (latest) => {
            if (ref.current) {
                ref.current.textContent = format ? format(latest) : latest.toFixed(0);
            }
        });

        return () => unsubscribe();
    }, [value, format]);

    return { ref };
}
