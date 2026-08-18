'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { CheckCircle2, Download, PlusCircle } from 'lucide-react';
import { PdfDeliveryNote } from '@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote';
import type { SuccessModalProps } from './SuccessModal.types';
import './SuccessModal.styles.css';

// Dynamically import PDFDownloadLink to prevent SSR issues with @react-pdf/renderer
const PDFDownloadLink = dynamic(
    () => import('@react-pdf/renderer').then(mod => mod.PDFDownloadLink),
    { ssr: false }
);

export function SuccessModal({ isOpen, note, onClose }: SuccessModalProps) {
    if (!isOpen || !note) return null;

    return (
        <div className="success-modal-overlay">
            <div className="success-modal-card">
                <div className="success-modal-content">
                    <CheckCircle2 size={56} className="success-modal-success-icon" />
                    
                    <h2 className="success-modal-title">¡nota de envío creada!</h2>
                    <p className="success-modal-description">
                        la nota de envío <span className="font-bold">{note.delivery_number}</span> ha sido guardada en el sistema con éxito.
                    </p>

                    <div className="success-modal-actions">
                        <PDFDownloadLink
                            document={<PdfDeliveryNote note={note} />}
                            fileName={`Nota_Envio_${note.delivery_number}.pdf`}
                            className="success-modal-btn success-modal-btn--primary"
                        >
                            {({ loading }) => (
                                <>
                                    <Download size={18} />
                                    <span>{loading ? 'generando pdf...' : 'descargar nota'}</span>
                                </>
                            )}
                        </PDFDownloadLink>

                        <button
                            type="button"
                            onClick={onClose}
                            className="success-modal-btn success-modal-btn--secondary"
                        >
                            <PlusCircle size={18} />
                            <span>crear otra nueva nota</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
