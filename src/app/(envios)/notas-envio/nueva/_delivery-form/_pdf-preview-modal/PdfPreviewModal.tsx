'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, Download, ExternalLink } from 'lucide-react';
import { Portal } from '@/components/ui/portal/Portal';
import { PdfDeliveryNote } from '@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote';
import type { PdfPreviewModalProps } from './PdfPreviewModal.types';
import './PdfPreviewModal.styles.css';

export function PdfPreviewModal({
    isOpen,
    onClose,
    note,
}: PdfPreviewModalProps) {
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!isOpen) {
            if (pdfUrl) {
                URL.revokeObjectURL(pdfUrl);
                setPdfUrl(null);
            }
            return;
        }

        let isMounted = true;
        setIsLoading(true);

        const generatePdfBlob = async () => {
            try {
                const { pdf } = await import('@react-pdf/renderer');
                const doc = <PdfDeliveryNote note={note} />;
                const blob = await pdf(doc).toBlob();
                if (isMounted) {
                    const url = URL.createObjectURL(blob);
                    setPdfUrl(url);
                    setIsLoading(false);
                }
            } catch (err) {
                console.error('Error generating PDF preview:', err);
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        generatePdfBlob();

        return () => {
            isMounted = false;
            if (pdfUrl) {
                URL.revokeObjectURL(pdfUrl);
            }
        };
    }, [isOpen, note]);

    if (!isOpen) return null;

    return (
        <Portal>
            <div className="pdf-preview-modal-overlay" onClick={onClose}>
                <div
                    className="pdf-preview-modal"
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Modal Header */}
                    <div className="pdf-preview-modal__header">
                        <div className="pdf-preview-modal__title-box">
                            <span className="pdf-preview-modal__title">Vista Previa de Nota de Envío</span>
                            <span className="pdf-preview-modal__subtitle">
                                {note.delivery_number} — Revisa las 3 copias (Original, Copia, Duplicado)
                            </span>
                        </div>

                        <div className="pdf-preview-modal__actions">
                            {pdfUrl && (
                                <a
                                    href={pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="pdf-preview-modal__action-btn"
                                    title="Abrir en pestaña nueva"
                                >
                                    <ExternalLink size={16} />
                                    <span>Abrir</span>
                                </a>
                            )}

                            <button
                                type="button"
                                onClick={onClose}
                                className="pdf-preview-modal__close-btn"
                                aria-label="Cerrar vista previa"
                                title="Cerrar"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Modal Body / PDF Viewer Frame */}
                    <div className="pdf-preview-modal__body">
                        {isLoading ? (
                            <div className="pdf-preview-modal__loading">
                                <Loader2 className="animate-spin" size={36} />
                                <span>Generando vista previa del documento...</span>
                            </div>
                        ) : pdfUrl ? (
                            <iframe
                                src={`${pdfUrl}#toolbar=0&navpanes=0`}
                                className="pdf-preview-modal__iframe"
                                title={`Vista previa de ${note.delivery_number}`}
                            />
                        ) : (
                            <div className="pdf-preview-modal__error">
                                <span>No se pudo generar la vista previa del PDF.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Portal>
    );
}
