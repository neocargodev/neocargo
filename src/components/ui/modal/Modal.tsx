'use client';

import { X } from 'lucide-react';
import { useModalLogic } from './Modal.logic';
import { Portal } from '@/components/ui/portal/Portal';
import type { ModalProps } from './Modal.types';
import './Modal.styles.css';

/**
 * Modal dialog for focused interactions
 */
export function Modal({
    isOpen,
    onClose,
    title,
    description,
    children,
    maxWidth = '500px',
    primaryActionLabel = 'Continuar',
    secondaryActionLabel = 'Cancelar',
    onPrimaryAction,
    onSecondaryAction,
    isPrimaryDisabled = false,
    isPrimaryLoading = false,
    isSecondaryDisabled = false,
    primaryActionType = 'button',
    primaryActionDestructive = false,
    formId,
}: ModalProps) {
    useModalLogic(isOpen, onClose);

    if (!isOpen) return null;

    const handleSecondary = onSecondaryAction || onClose;

    return (
        <Portal>
            {/* Full-screen wrapper captures ALL clicks so nothing passes through */}
            <div className="modal-overlay" onClick={onClose}>
                <div
                    className="modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={title ? 'modal-title' : undefined}
                    aria-describedby={description ? 'modal-desc' : undefined}
                    style={{ maxWidth }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="modal__header">
                        <div className="modal__header-content">
                            <span className="modal__title" id="modal-title">{title}</span>
                            {description && (
                                <span className="modal__description" id="modal-desc">{description}</span>
                            )}
                        </div>
                        <button className="modal__close" onClick={onClose} aria-label="Cerrar modal" title="Cerrar">
                            <X size={18} />
                        </button>
                    </div>

                    <div className="modal__content">
                        {children}
                    </div>

                    <div className="modal__footer">
                        <button
                            type="button"
                            className="modal__btn-secondary"
                            onClick={handleSecondary}
                            disabled={isSecondaryDisabled}
                        >
                            {secondaryActionLabel}
                        </button>
                        <button
                            type={primaryActionType}
                            form={formId}
                            className={`modal__btn-primary ${primaryActionDestructive ? 'destructive' : ''}`}
                            onClick={primaryActionType === 'button' ? onPrimaryAction : undefined}
                            disabled={isPrimaryDisabled || isPrimaryLoading}
                        >
                            {isPrimaryLoading ? 'Procesando...' : primaryActionLabel}
                        </button>
                    </div>
                </div>
            </div>
        </Portal>
    );
}
