'use client';

import { Modal } from '@/components/ui/modal/Modal';
import type { ConfirmDialogProps } from './ConfirmDialog.types';

/**
 * ConfirmDialog — used for all destructive actions (delete, discard changes, etc.)
 */
export function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = 'Eliminar',
    cancelLabel = 'Cancelar',
    destructive = true,
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    return (
        <Modal
            isOpen={open}
            onClose={onCancel}
            title={title}
            description={message}
            primaryActionLabel={confirmLabel}
            secondaryActionLabel={cancelLabel}
            onPrimaryAction={onConfirm}
            onSecondaryAction={onCancel}
            primaryActionDestructive={destructive}
            isPrimaryLoading={loading}
            maxWidth="420px"
        />
    );
}
