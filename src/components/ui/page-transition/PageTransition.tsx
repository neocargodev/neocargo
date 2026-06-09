'use client';

import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import { usePageEntranceAnimation, usePageExitAnimation } from './PageTransition.logic';
import type { PageTransitionProps, PageTransitionRef } from './PageTransition.types';
import './PageTransition.styles.css';

/**
 * PageTransition — Reusable GSAP entrance/exit wrapper.
 *
 * Wraps children with a smooth fade-in + scale entrance on mount.
 * Exposes `playExit()` via ref for coordinated exit before navigation.
 *
 * Usage:
 * ```tsx
 * const transitionRef = useRef<PageTransitionRef>(null);
 *
 * const handleNavigate = async () => {
 *   await transitionRef.current?.playExit();
 *   router.push('/next-page');
 * };
 *
 * <PageTransition ref={transitionRef}>
 *   <YourPageContent />
 * </PageTransition>
 * ```
 */
export const PageTransition = forwardRef<PageTransitionRef, PageTransitionProps>(
    function PageTransition({ children, duration, delay, className }, ref) {
        const containerRef = useRef<HTMLDivElement>(null);
        const overlayRef = useRef<HTMLDivElement>(null);

        // Entrance animation
        usePageEntranceAnimation(containerRef, { duration, delay });

        // Exit animation
        const { playExit } = usePageExitAnimation(containerRef, overlayRef);

        // Expose exit to parent via ref
        useImperativeHandle(ref, () => ({
            playExit,
        }), [playExit]);

        return (
            <>
                <div
                    ref={containerRef}
                    className={`page-transition ${className || ''}`}
                    style={{ opacity: 0 }}
                >
                    {children}
                </div>
                <div ref={overlayRef} className="page-transition__overlay" />
            </>
        );
    }
);
