'use client';

import { useSyncExternalStore } from 'react';

/**
 * Hook that returns true when viewport is at or below the given breakpoint.
 * Uses `matchMedia` for performance (no resize listener polling).
 */
export function useIsMobile(breakpoint = 768): boolean {
    return useSyncExternalStore(
        (onStoreChange) => {
            const mediaQueryList = window.matchMedia(`(max-width: ${breakpoint}px)`);
            mediaQueryList.addEventListener('change', onStoreChange);
            return () => mediaQueryList.removeEventListener('change', onStoreChange);
        },
        () => window.matchMedia(`(max-width: ${breakpoint}px)`).matches,
        () => false
    );
}
