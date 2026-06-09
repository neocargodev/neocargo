import type { AnimatedNumberProps } from './AnimatedNumber.types';
import { useAnimatedNumberLogic } from './AnimatedNumber.logic';
import './AnimatedNumber.styles.css';

export function AnimatedNumber({ value, format }: AnimatedNumberProps) {
    const { ref } = useAnimatedNumberLogic(value, format);

    return <span ref={ref} />;
}
