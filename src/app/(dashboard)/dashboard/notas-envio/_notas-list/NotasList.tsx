'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Download, AlertCircle, FileText, Loader2, Trash2, Pencil, MapPin, Truck, Eye } from 'lucide-react';
import { Modal } from '@/components/ui/modal/Modal';
import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import type { DeliveryNote } from '@/features/delivery-notes/delivery-notes.types';
import { useNotasListLogic } from './NotasList.logic';
import './NotasList.styles.css';

export interface NotasListProps {
    allowDelete?: boolean;
}

export function NotasList({ allowDelete }: NotasListProps = {}) {
    const router = useRouter();
    const pathname = usePathname();
    const canDelete = allowDelete !== undefined ? allowDelete : Boolean(pathname?.startsWith('/dashboard'));

    const {
        notes,
        isLoading,
        error,
        searchQuery,
        setSearchQuery,
        downloadingNoteId,
        handleDownloadPdf,
        noteToDelete,
        isDeleting,
        openDeleteModal,
        closeDeleteModal,
        handleConfirmDelete,
    } = useNotasListLogic();

    const [previewingNoteId, setPreviewingNoteId] = useState<string | null>(null);

    // Format Date: e.g., DD/MM/YYYY
    const formatDate = (dateStr: string) => {
        try {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                return `${parts[2]}/${parts[1]}/${parts[0]}`;
            }
            return new Date(dateStr).toLocaleDateString('es-GT', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    // Open PDF preview directly in a new browser tab
    const handleOpenPreviewTab = async (note: DeliveryNote) => {
        setPreviewingNoteId(note.id);
        try {
            const { pdf } = await import('@react-pdf/renderer');
            const { PdfDeliveryNote } = await import('@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote');
            
            const doc = PdfDeliveryNote({ note });
            const blob = await pdf(doc).toBlob();
            
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
        } catch (err) {
            console.error('Error al previsualizar el PDF:', err);
        } finally {
            setPreviewingNoteId(null);
        }
    };

    const handleRowClick = (note: DeliveryNote) => {
        if (note.status === 'completed') {
            handleOpenPreviewTab(note);
        } else {
            router.push(`/notas-envio/nueva?id=${note.id}`);
        }
    };

    return (
        <div className="notas-list-wrapper">
            <div className="notas-list-header-row">
                <div>
                    <h1 className="notas-list-title">Notas de Envío</h1>
                    <p className="notas-list-subtitle">Historial de traslados, borradores y entregas</p>
                </div>
            </div>

            {/* Filter / Search Bar */}
            <div className="notas-list-filter-row">
                <div className="search-input-wrapper">
                    <Search className="search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por número, contacto, destino..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* List Content */}
            <div className="notas-list-content">
                {isLoading ? (
                    <div className="notas-list-loading">
                        <Loader2 className="animate-spin" size={32} />
                        <span>Cargando notas de envío...</span>
                    </div>
                ) : error ? (
                    <div className="notas-list-error">
                        <AlertCircle size={32} />
                        <span>Error al cargar notas de envío: {error}</span>
                    </div>
                ) : notes.length === 0 ? (
                    <div className="notas-list-empty">
                        <FileText size={48} />
                        <h3>No hay notas de envío</h3>
                        <p>
                            {searchQuery
                                ? 'No se encontraron resultados para los filtros aplicados.'
                                : 'Las notas de envío creadas por los pilotos aparecerán aquí.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* ── Desktop Table View ── */}
                        <div className="notas-table-container">
                            <table className="notas-table">
                                <thead>
                                    <tr>
                                        <th className="notas-col-fecha">Fecha</th>
                                        <th className="notas-col-numero">Número</th>
                                        <th className="notas-col-estado">Estado</th>
                                        <th className="notas-col-retiro">Retiro (Origen)</th>
                                        <th className="notas-col-entrega">Entrega (Destino)</th>
                                        <th className="notas-col-unidad">Unidad</th>
                                        <th className="th-center notas-col-acciones">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {notes.map((note) => (
                                        <tr
                                            key={note.id}
                                            onClick={() => handleRowClick(note)}
                                            className="notas-table-row"
                                        >
                                            <td className="notas-col-fecha font-semibold">{formatDate(note.date)}</td>
                                            <td className="notas-col-numero font-bold text-primary">{note.delivery_number}</td>
                                            <td className="notas-col-estado">
                                                <span className={`nota-status-badge nota-status-badge--${note.status || 'draft'}`}>
                                                    {note.status === 'completed' ? 'Descargada' : 'Borrador'}
                                                </span>
                                            </td>
                                            <td className="notas-col-retiro">
                                                <div className="notas-cell-location">
                                                    <span className="font-medium text-truncate" title={note.retiro_entrega || ''}>
                                                        {note.retiro_entrega || '-'}
                                                    </span>
                                                    {note.retiro_direccion && (
                                                        <span className="text-muted text-xs text-truncate" title={note.retiro_direccion}>
                                                            {note.retiro_direccion}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="notas-col-entrega">
                                                <div className="notas-cell-location">
                                                    <span className="font-medium text-truncate" title={note.entrega_entrega || ''}>
                                                        {note.entrega_entrega || '-'}
                                                    </span>
                                                    {note.entrega_direccion && (
                                                        <span className="text-muted text-xs text-truncate" title={note.entrega_direccion}>
                                                            {note.entrega_direccion}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="notas-col-unidad text-muted">
                                                <span className="notas-cell-unit" title={note.retiro_unidad || ''}>
                                                    {note.retiro_unidad || '-'}
                                                </span>
                                            </td>
                                            <td className="td-center notas-col-acciones" onClick={(e) => e.stopPropagation()}>
                                                <div className="table-actions-cell">
                                                    {note.status === 'completed' ? (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleOpenPreviewTab(note)}
                                                                disabled={previewingNoteId === note.id}
                                                                className="notas-list-preview-btn"
                                                                title="Previsualizar nota en nueva pestaña"
                                                                aria-label="Previsualizar nota"
                                                            >
                                                                {previewingNoteId === note.id ? (
                                                                    <Loader2 className="animate-spin" size={14} />
                                                                ) : (
                                                                    <Eye size={14} />
                                                                )}
                                                                <span>Previsualizar</span>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => handleDownloadPdf(note)}
                                                                className="notas-list-download-btn"
                                                                disabled={downloadingNoteId === note.id}
                                                                aria-label={`Descargar PDF de nota ${note.delivery_number}`}
                                                            >
                                                                {downloadingNoteId === note.id ? (
                                                                    <Loader2 className="animate-spin" size={14} />
                                                                ) : (
                                                                    <Download size={14} />
                                                                )}
                                                                <span>Descargar</span>
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => router.push(`/notas-envio/nueva?id=${note.id}`)}
                                                            className="notas-list-edit-btn"
                                                            title="Editar nota"
                                                            aria-label="Editar nota"
                                                        >
                                                            <Pencil size={14} />
                                                            <span>Editar</span>
                                                        </button>
                                                    )}

                                                    {canDelete && (
                                                        <IconButton
                                                            icon={Trash2}
                                                            variant="danger"
                                                            size="sm"
                                                            title="Eliminar nota"
                                                            ariaLabel="Eliminar nota de envío"
                                                            onClick={() => openDeleteModal(note)}
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ── Mobile Responsive Card View ── */}
                        <div className="notas-mobile-cards-list">
                            {notes.map((note) => (
                                <div
                                    key={note.id}
                                    className="notas-mobile-card"
                                    onClick={() => handleRowClick(note)}
                                >
                                    {/* Card Top Row */}
                                    <div className="notas-mobile-card__header">
                                        <div className="flex items-center gap-2">
                                            <span className="notas-mobile-card__number">{note.delivery_number}</span>
                                            <span className={`nota-status-badge nota-status-badge--${note.status || 'draft'}`}>
                                                {note.status === 'completed' ? 'Descargada' : 'Borrador'}
                                            </span>
                                        </div>
                                        <span className="notas-mobile-card__date">{formatDate(note.date)}</span>
                                    </div>

                                    {/* Card Content */}
                                    <div className="notas-mobile-card__body">
                                        <div className="notas-mobile-card__point">
                                            <MapPin size={14} className="text-primary mt-0.5 shrink-0" />
                                            <div className="flex flex-col">
                                                <span className="notas-mobile-card__point-label">Retiro:</span>
                                                <span className="notas-mobile-card__point-val">
                                                    {note.retiro_entrega || 'Sin contacto'} {note.retiro_direccion ? `• ${note.retiro_direccion}` : ''}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="notas-mobile-card__point">
                                            <MapPin size={14} className="text-success mt-0.5 shrink-0" />
                                            <div className="flex flex-col">
                                                <span className="notas-mobile-card__point-label">Entrega:</span>
                                                <span className="notas-mobile-card__point-val">
                                                    {note.entrega_entrega || 'Sin contacto'} {note.entrega_direccion ? `• ${note.entrega_direccion}` : ''}
                                                </span>
                                            </div>
                                        </div>

                                        {note.retiro_unidad && (
                                            <div className="notas-mobile-card__point">
                                                <Truck size={14} className="text-label-secondary mt-0.5 shrink-0" />
                                                <div className="flex flex-col">
                                                    <span className="notas-mobile-card__point-label">Unidad:</span>
                                                    <span className="notas-mobile-card__point-val">{note.retiro_unidad}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Card Footer Actions */}
                                    <div className="notas-mobile-card__footer" onClick={(e) => e.stopPropagation()}>
                                        <div className="notas-mobile-actions">
                                            {note.status === 'completed' ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenPreviewTab(note)}
                                                        disabled={previewingNoteId === note.id}
                                                        className="notas-mobile-btn notas-mobile-btn--preview"
                                                    >
                                                        {previewingNoteId === note.id ? (
                                                            <Loader2 className="animate-spin" size={14} />
                                                        ) : (
                                                            <Eye size={14} />
                                                        )}
                                                        <span>Previsualizar</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDownloadPdf(note)}
                                                        className="notas-mobile-btn notas-mobile-btn--download"
                                                        disabled={downloadingNoteId === note.id}
                                                    >
                                                        {downloadingNoteId === note.id ? (
                                                            <Loader2 className="animate-spin" size={14} />
                                                        ) : (
                                                            <Download size={14} />
                                                        )}
                                                        <span>Descargar</span>
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => router.push(`/notas-envio/nueva?id=${note.id}`)}
                                                    className="notas-mobile-btn notas-mobile-btn--edit"
                                                >
                                                    <Pencil size={14} />
                                                    <span>Editar</span>
                                                </button>
                                            )}

                                            {canDelete && (
                                                <IconButton
                                                    icon={Trash2}
                                                    variant="danger"
                                                    size="sm"
                                                    title="Eliminar nota"
                                                    ariaLabel="Eliminar nota de envío"
                                                    onClick={() => openDeleteModal(note)}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Confirmation Modal for Delete */}
            {canDelete && (
                <Modal
                    isOpen={Boolean(noteToDelete)}
                    onClose={closeDeleteModal}
                    title="Eliminar Nota de Envío"
                    description="Esta acción es irreversible."
                    primaryActionLabel="Eliminar"
                    secondaryActionLabel="Cancelar"
                    primaryActionDestructive={true}
                    isPrimaryLoading={isDeleting}
                    onPrimaryAction={handleConfirmDelete}
                >
                    <p className="delete-modal-text">
                        ¿Estás seguro de que deseas eliminar la nota de envío{' '}
                        <strong>{noteToDelete?.delivery_number}</strong>? Los datos y firmas
                        se eliminarán permanentemente y no se podrán recuperar.
                    </p>
                </Modal>
            )}
        </div>
    );
}
