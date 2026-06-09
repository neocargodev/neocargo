import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Hook that initializes Lenis for smooth scrolling.
 * Disabled on mobile where native momentum scrolling is preferred
 * and transform: translate3d() breaks position:fixed.
 */
export function useSmoothScrollLogic(enabled = true) {
    useEffect(() => {
        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        if (isMobile || !enabled) return;

        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            touchMultiplier: 2,
        });

        let frameId: number;

        function raf(time: number) {
            lenis.raf(time);
            frameId = requestAnimationFrame(raf);
        }

        frameId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(frameId);
            lenis.destroy();
        };
    }, [enabled]);
}
