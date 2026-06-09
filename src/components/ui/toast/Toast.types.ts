export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
    id: string;
    type: ToastType;
    message: string;
    duration?: number;
    exiting?: boolean;
}

export interface ToastProps {
    toast: ToastData;
    onDismiss: (id: string) => void;
}

export interface ToastContainerProps {
    className?: string;
}
