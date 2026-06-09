'use client';

import { useEffect, useRef } from 'react';

export function useModalLogic(isOpen: boolean, onClose: () => void) {
    const previousActiveElement = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        previousActiveElement.current = document.activeElement as HTMLElement;

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        // Focus trap
        const handleTab = (e: KeyboardEvent) => {
            if (e.key !== 'Tab') return;

            const modal = document.querySelector('[role="dialog"]') as HTMLElement;
            if (!modal) return;

            const focusableElements = modal.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
            );
            const firstFocusable = focusableElements[0];
            const lastFocusable = focusableElements[focusableElements.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable?.focus();
                }
            } else {
                if (document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable?.focus();
                }
            }
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleEscape);
        window.addEventListener('keydown', handleTab);

        // Auto-focus first focusable element in modal
        requestAnimationFrame(() => {
            const modal = document.querySelector('[role="dialog"]') as HTMLElement;
            const firstFocusable = modal?.querySelector<HTMLElement>(
                'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
            );
            firstFocusable?.focus();
        });

        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleEscape);
            window.removeEventListener('keydown', handleTab);

            if (previousActiveElement.current) {
                previousActiveElement.current.focus();
            }
        };
    }, [isOpen, onClose]);
}
