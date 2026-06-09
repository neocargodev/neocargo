import { useSyncExternalStore } from 'react';

/**
 * Hook to handle portal mounting state and root element resolution.
 */
export function usePortalLogic() {
    const mounted = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false
    );

    const getPortalRoot = () => document.getElementById('portal-root');

    return { mounted, getPortalRoot };
}
