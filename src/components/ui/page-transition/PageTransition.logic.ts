import { useLayoutEffect, useEffect, RefObject } from 'react';
import gsap from 'gsap';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * GSAP entrance animation for page content.
 * Fades in with slight upward motion and scale.
 */
export function usePageEntranceAnimation(
    containerRef: RefObject<HTMLDivElement | null>,
    options: { duration?: number; delay?: number } = {}
) {
    const { duration = 0.8, delay = 0 } = options;

    useIsomorphicLayoutEffect(() => {
        if (!containerRef.current) return;

        const ctx = gsap.context(() => {
            // Set initial hidden state
            gsap.set(containerRef.current, {
                opacity: 0,
                y: 24,
                scale: 0.97,
            });

            // Entrance animation
            gsap.to(containerRef.current, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration,
                delay,
                ease: 'power3.out',
                clearProps: 'scale,y,transform',
            });

            // Stagger children if present
            const children = containerRef.current?.children;
            if (children && children.length > 1) {
                gsap.from(Array.from(children), {
                    opacity: 0,
                    y: 16,
                    stagger: 0.08,
                    duration: duration * 0.75,
                    delay: delay + 0.15,
                    ease: 'power3.out',
                });
            }
        }, containerRef);

        return () => ctx.revert();
    }, [containerRef, duration, delay]);
}

/**
 * GSAP exit animation — fades out + overlay
 * Returns a promise that resolves when animation completes.
 */
export function usePageExitAnimation(
    containerRef: RefObject<HTMLDivElement | null>,
    overlayRef: RefObject<HTMLDivElement | null>
) {
    const playExit = async (): Promise<void> => {
        return new Promise((resolve) => {
            const tl = gsap.timeline({ onComplete: resolve });

            // Fade out content
            tl.to(containerRef.current, {
                opacity: 0,
                y: -16,
                scale: 0.97,
                duration: 0.4,
                ease: 'power3.in',
            });

            // Fade in overlay
            if (overlayRef.current) {
                tl.to(overlayRef.current, {
                    opacity: 1,
                    duration: 0.5,
                    ease: 'power2.inOut',
                    display: 'block',
                }, '-=0.2');
            }
        });
    };

    return { playExit };
}
