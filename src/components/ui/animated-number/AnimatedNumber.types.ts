import type { MotionValue } from 'motion/react';

export interface AnimatedNumberProps {
    value: MotionValue<number>;
    format?: (v: number) => string;
}
