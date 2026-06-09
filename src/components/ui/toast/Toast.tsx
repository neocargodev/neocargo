'use client';

import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToastLogic } from './Toast.logic';
import type { ToastProps } from './Toast.types';
import { Portal } from '@/components/ui/portal/Portal';
import './Toast.styles.css';

const ICONS = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
};

function ToastItem({ toast, onDismiss }: ToastProps) {
    const Icon = ICONS[toast.type];
    return (
        <div className={`toast toast--${toast.type} ${toast.exiting ? 'toast--exiting' : ''}`} role="alert">
            <Icon size={18} className="toast__icon" />
            <span className="toast__message">{toast.message}</span>
            <button className="toast__dismiss" onClick={() => onDismiss(toast.id)} aria-label="Cerrar">
                <X size={14} />
            </button>
        </div>
    );
}

/**
 * ToastContainer — mount once in the root layout.
 * Individual toasts are triggered via showToast().
 */
export function ToastContainer() {
    const { toasts, dismissToast } = useToastLogic();

    if (toasts.length === 0) return null;

    return (
        <Portal>
            <div className="toast-container">
                {toasts.map((t) => (
                    <ToastItem key={t.id} toast={t} onDismiss={dismissToast} />
                ))}
            </div>
        </Portal>
    );
}

export { showToast } from './Toast.logic';
