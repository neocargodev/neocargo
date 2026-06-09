import { useEffect, useCallback } from 'react';

/**
 * Hook for NotificationDropdown — handles Escape to close.
 */
export function useNotificationDropdownLogic(open: boolean, onClose: () => void) {
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
    }, [onClose]);

    useEffect(() => {
        if (open) {
            document.addEventListener('keydown', handleKeyDown);
        }
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, handleKeyDown]);
}
