export interface ConfirmDialogProps {
    /** Whether the dialog is visible */
    open: boolean;
    /** Dialog title */
    title: string;
    /** Dialog message/description */
    message: string;
    /** Confirm button text. Default: 'Eliminar' */
    confirmLabel?: string;
    /** Cancel button text. Default: 'Cancelar' */
    cancelLabel?: string;
    /** Whether the action is destructive (red button). Default: true */
    destructive?: boolean;
    /** Whether the confirm action is in progress */
    loading?: boolean;
    /** Called when user confirms */
    onConfirm: () => void;
    /** Called when user cancels or clicks backdrop */
    onCancel: () => void;
}
