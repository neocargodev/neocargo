import { ReactNode } from 'react';

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children?: ReactNode;
    maxWidth?: string;
    primaryActionLabel?: string;
    secondaryActionLabel?: string;
    onPrimaryAction?: () => void;
    onSecondaryAction?: () => void;
    isPrimaryDisabled?: boolean;
    isPrimaryLoading?: boolean;
    isSecondaryDisabled?: boolean;
    primaryActionType?: 'button' | 'submit';
    primaryActionDestructive?: boolean;
    formId?: string;
}
