import { useEffect, useCallback } from 'react';

export function useAvatarPopoverLogic(open: boolean, onClose: () => void) {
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
