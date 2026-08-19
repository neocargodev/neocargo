'use client';

import React from 'react';
import { Search, Download, AlertCircle, FileText, Loader2, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card/Card';
import { Modal } from '@/components/ui/modal/Modal';
import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { useNotasListLogic } from './NotasList.logic';
import './NotasList.styles.css';

export function NotasList() {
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

    return (
        <div className="notas-list-wrapper">
            <div className="notas-list-header-row">
                <div>
                    <h1 className="notas-list-title">Notas de Envío</h1>
                    <p className="notas-list-subtitle">Listado histórico de traslados y entregas</p>
                </div>
            </div>

            {/* Filter / Search Bar */}
            <div className="notas-list-filter-row">
                <div className="search-input-wrapper">
                    <Search className="search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por número de envío, contacto, dirección..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Table Container */}
            <Card className="notas-list-card">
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
                    <div className="notas-table-container">
                        <table className="notas-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Número de envío</th>
                                    <th>Retiro (Origen)</th>
                                    <th>Entrega (Destino)</th>
                                    <th>Unidad</th>
                                    <th className="th-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notes.map((note) => (
                                    <tr key={note.id}>
                                        <td className="font-semibold">{formatDate(note.date)}</td>
                                        <td className="font-bold text-primary">{note.delivery_number}</td>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{note.retiro_entrega}</span>
                                                <span className="text-muted text-xs">{note.retiro_direccion}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{note.entrega_entrega}</span>
                                                <span className="text-muted text-xs">{note.entrega_direccion}</span>
                                            </div>
                                        </td>
                                        <td className="text-muted">{note.retiro_unidad}</td>
                                        <td className="td-center">
                                            <div className="table-actions-cell">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDownloadPdf(note)}
                                                    className="notas-list-download-btn"
                                                    disabled={downloadingNoteId === note.id}
                                                    aria-label={`Descargar PDF de nota ${note.delivery_number}`}
                                                >
                                                    {downloadingNoteId === note.id ? (
                                                        <Loader2 className="animate-spin" size={15} />
                                                    ) : (
                                                        <Download size={15} />
                                                    )}
                                                    <span>{downloadingNoteId === note.id ? 'Generando...' : 'Descargar'}</span>
                                                </button>

                                                <IconButton
                                                    icon={Trash2}
                                                    variant="danger"
                                                    size="sm"
                                                    title="Eliminar nota de envío"
                                                    ariaLabel="Eliminar nota de envío"
                                                    onClick={() => openDeleteModal(note)}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Confirmation Modal */}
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
        </div>
    );
}
