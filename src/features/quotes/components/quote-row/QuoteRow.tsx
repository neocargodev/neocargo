'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Copy, Trash2, BookmarkPlus } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { QuoteStatusBadge } from '../quote-status-badge/QuoteStatusBadge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { ActionMenu } from '@/components/ui/action-menu';
import { useQuoteActions } from '@/features/quotes/hooks/useQuoteActions';
import { SaveAsTemplateModal } from '@/features/templates/components/save-as-template-modal/SaveAsTemplateModal';
import type { QuoteRowProps } from './QuoteRow.types';
import './QuoteRow.styles.css';

export function QuoteRow({ quote, entityFilter, onMutate }: QuoteRowProps) {
    const router = useRouter();
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const { duplicate, deleteQuote, saveAsTemplate } = useQuoteActions(onMutate);

    const handleClick = () => {
        router.push(`/dashboard/quotes/${quote.id}`);
    };

    const handleEdit = () => {
        router.push(`/dashboard/quotes/${quote.id}/edit`);
    };

    const handleDuplicate = async () => {
        await duplicate(quote.id);
    };

    const handleDeleteClick = () => {
        setShowDeleteConfirm(true);
    };

    const handleDeleteConfirm = async () => {
        await deleteQuote(quote.id, quote.quote_number);
        setShowDeleteConfirm(false);
    };

    const formattedDate = new Date(quote.created_at).toLocaleDateString('es-GT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

    return (
        <>
            <div className="quote-row" onClick={handleClick}>
                <span className="quote-item-date">{formattedDate}</span>
                <div className="quote-item-project">
                    <span className="quote-item-project-name">{quote.project_name}</span>
                    <span className="quote-item-number">{quote.quote_number}</span>
                </div>

                {entityFilter?.type === 'brand' ? (
                    <>
                        <span className="quote-item-agency">{quote.agency_name || 'Trabajo Directo'}</span>
                        <span className="quote-item-contact">{quote.contact_name || 'Sin contacto'}</span>
                    </>
                ) : entityFilter?.type === 'agency' ? (
                    <>
                        <span className="quote-item-client">{quote.brand_name}</span>
                        <span className="quote-item-contact">{quote.contact_name || 'Sin contacto'}</span>
                    </>
                ) : (
                    <>
                        <span className="quote-item-client">{quote.brand_name}</span>
                        <span className="quote-item-agency">{quote.agency_name || 'Trabajo Directo'}</span>
                    </>
                )}

                <span className="quote-item-amount font-semibold">
                    {formatCurrency(quote.total_final || quote.total, quote.currency)}
                </span>
                <div className="quote-item-status">
                    <QuoteStatusBadge status={quote.status} />
                </div>

                {/* ── Hover Actions ── */}
                <div className="quote-row__actions">
                    <ActionMenu
                        options={[
                            {
                                label: 'Editar',
                                icon: Pencil,
                                onClick: handleEdit,
                            },
                            {
                                label: 'Duplicar',
                                icon: Copy,
                                onClick: handleDuplicate,
                            },
                            {
                                label: 'Crear Template',
                                icon: BookmarkPlus,
                                onClick: () => setIsTemplateModalOpen(true),
                            },
                            {
                                label: 'Eliminar',
                                icon: Trash2,
                                onClick: handleDeleteClick,
                                danger: true,
                            },
                        ]}
                    />
                </div>
            </div>

            <ConfirmDialog
                open={showDeleteConfirm}
                title="Mover a la papelera"
                message={`¿Estás seguro de mover la cotización ${quote.quote_number} a la papelera? Podrás restaurarla o eliminarla definitivamente desde allí.`}
                confirmLabel="Mover a la papelera"
                cancelLabel="Cancelar"
                destructive
                onConfirm={handleDeleteConfirm}
                onCancel={() => setShowDeleteConfirm(false)}
            />

            <SaveAsTemplateModal
                isOpen={isTemplateModalOpen}
                onClose={() => setIsTemplateModalOpen(false)}
                onSave={async (name, description, icon, color) => {
                    await saveAsTemplate(quote.id, { name, description, icon, color });
                    setIsTemplateModalOpen(false);
                }}
                defaultName={quote.brand_name}
            />
        </>
    );
}


