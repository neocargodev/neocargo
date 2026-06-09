'use client';

import { useState, useCallback, useEffect } from 'react';
import type { ToastData, ToastType } from './Toast.types';

let toastCounter = 0;
let globalAddToast: ((toast: ToastData) => void) | null = null;

/**
 * Hook that manages toast state and provides add/dismiss functions.
 */
export function useToastLogic() {
    const [toasts, setToasts] = useState<ToastData[]>([]);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.map((t) => t.id === id ? { ...t, exiting: true } : t));
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 300);
    }, []);

    const addToast = useCallback((toast: ToastData) => {
        setToasts((prev) => [...prev, toast]);
        const duration = toast.duration ?? 4000;
        setTimeout(() => {
            dismissToast(toast.id);
        }, duration);
    }, [dismissToast]);

    useEffect(() => {
        globalAddToast = addToast;
        return () => {
            globalAddToast = null;
        };
    }, [addToast]);

    return { toasts, addToast, dismissToast };
}

/**
 * Global toast trigger — call from anywhere.
 */
export function showToast(type: ToastType, message: string, duration?: number) {
    const toast: ToastData = {
        id: `toast-${++toastCounter}`,
        type,
        message,
        duration,
    };
    if (globalAddToast) {
        globalAddToast(toast);
    }
}
