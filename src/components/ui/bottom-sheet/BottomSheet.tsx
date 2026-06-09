'use client';

import { X } from 'lucide-react';
import { useBottomSheetLogic } from './BottomSheet.logic';
import { Portal } from '@/components/ui/portal/Portal';
import type { BottomSheetProps } from './BottomSheet.types';
import './BottomSheet.styles.css';

/**
 * BottomSheet — mobile replacement for dropdowns and popovers.
 * Slides up from bottom with drag handle.
 */
export function BottomSheet({
    open,
    onClose,
    title,
    children,
    height = 'auto',
}: BottomSheetProps) {
    useBottomSheetLogic(open, onClose);

    if (!open) return null;

    return (
        <Portal>
            <div className="bottom-sheet__backdrop" onClick={onClose} />
            <div className="bottom-sheet" role="dialog" aria-modal="true" aria-labelledby={title ? 'bottom-sheet-title' : undefined} style={{ height }}>
                <div className="bottom-sheet__handle">
                    <div className="bottom-sheet__handle-bar" />
                </div>
                {title && (
                    <div className="bottom-sheet__header">
                        <span className="bottom-sheet__title" id="bottom-sheet-title">{title}</span>
                        <button className="bottom-sheet__close" onClick={onClose} aria-label="Cerrar">
                            <X size={18} />
                        </button>
                    </div>
                )}
                <div className="bottom-sheet__content">
                    {children}
                </div>
            </div>
        </Portal>
    );
}
