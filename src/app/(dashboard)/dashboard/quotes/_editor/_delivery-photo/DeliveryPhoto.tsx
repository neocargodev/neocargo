'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Trash2, Loader2, Eye, X, Lock, Pencil } from 'lucide-react';
import { useDeliveryPhotoLogic } from './DeliveryPhoto.logic';
import type { DeliveryPhotoProps } from './DeliveryPhoto.types';
import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import './DeliveryPhoto.styles.css';

export function DeliveryPhoto({ 
    quoteId, 
    initialPhotoUrl, 
    initialNotes,
    onPhotoUploaded,
    onNotesUpdated 
}: DeliveryPhotoProps) {
    const { 
        photoUrl, 
        isUploading, 
        isImageLoading, 
        notes,
        setNotes,
        isEditingNotes,
        setIsEditingNotes,
        isSavingNotes,
        setIsImageLoading, 
        uploadPhoto, 
        deletePhoto,
        saveNotes,
        cancelEditNotes
    } = useDeliveryPhotoLogic(
        quoteId,
        initialPhotoUrl,
        initialNotes || '',
        onPhotoUploaded,
        onNotesUpdated
    );
    const [showLightbox, setShowLightbox] = useState(false);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const displayUrl = photoUrl 
        ? (photoUrl.startsWith('http') 
            ? photoUrl 
            : `/api/quotes/${quoteId}/delivery-photo?k=${encodeURIComponent(photoUrl)}`)
        : null;

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            await uploadPhoto(file);
        }
    };

    return (
        <div className="delivery-photo-card">
            {/* 1. SECCIÓN COMPROBANTE DE ENTREGA (FOTO) */}
            <div className="delivery-photo-group">
                <h4 className="delivery-photo-title">Comprobante de entrega</h4>

                {isUploading && !displayUrl ? (
                    <div className="delivery-photo-loading">
                        <Loader2 size={16} className="animate-spin text-primary" />
                        <span>Cargando...</span>
                    </div>
                ) : displayUrl ? (
                    <>
                        <div 
                            className="delivery-photo-preview-container"
                            onClick={() => !isImageLoading && setShowLightbox(true)}
                            style={{ cursor: isImageLoading ? 'default' : 'pointer' }}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={displayUrl}
                                alt="Comprobante de entrega"
                                className="delivery-photo-img"
                                onLoad={() => setIsImageLoading(false)}
                                onError={() => setIsImageLoading(false)}
                                style={{ opacity: isImageLoading ? 0 : 1, transition: 'opacity 0.2s' }}
                            />

                            {(isUploading || isImageLoading) && (
                                <div className="delivery-photo-overlay-loader">
                                    <Loader2 size={16} className="animate-spin text-primary" />
                                    <span>Cargando...</span>
                                </div>
                            )}

                            {!isImageLoading && !isUploading && (
                                <div className="delivery-photo-actions">
                                    <IconButton
                                        icon={Eye}
                                        variant="default"
                                        size="sm"
                                        title="Ver en pantalla completa"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowLightbox(true);
                                        }}
                                    />
                                    <IconButton
                                        icon={Trash2}
                                        variant="danger"
                                        size="sm"
                                        title="Eliminar comprobante"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowConfirmDelete(true);
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        {showLightbox && mounted && createPortal(
                            <div 
                                className="delivery-photo-lightbox"
                                onClick={() => setShowLightbox(false)}
                            >
                                <button 
                                    className="delivery-photo-lightbox-close"
                                    onClick={() => setShowLightbox(false)}
                                    title="Cerrar"
                                >
                                    <X size={18} />
                                </button>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img 
                                    src={displayUrl} 
                                    alt="Comprobante a pantalla completa" 
                                    className="delivery-photo-lightbox-img" 
                                    onClick={(e) => e.stopPropagation()} 
                                />
                            </div>,
                            document.body
                        )}

                        {showConfirmDelete && (
                            <ConfirmDialog
                                open={showConfirmDelete}
                                title="¿Eliminar comprobante de entrega?"
                                message="Esta acción no se puede deshacer. Se eliminará la fotografía del comprobante permanentemente de los registros de entrega."
                                confirmLabel="Eliminar"
                                cancelLabel="Cancelar"
                                onConfirm={async () => {
                                    setShowConfirmDelete(false);
                                    await deletePhoto();
                                }}
                                onCancel={() => setShowConfirmDelete(false)}
                            />
                        )}
                    </>
                ) : (
                    <label className="delivery-photo-dropzone">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <Camera size={24} className="delivery-photo-icon" />
                        <span className="delivery-photo-label">
                            Seleccionar fotografía como comprobante de entrega
                        </span>
                    </label>
                )}
            </div>

            {/* 2. DIVIDER */}
            <hr className="delivery-photo-divider" />

            {/* 3. SECCIÓN COMENTARIOS INTERNOS (SIEMPRE DISPONIBLE) */}
            <div className="delivery-notes-group">
                <div className="delivery-notes-header">
                    <span className="delivery-notes-title">Comentarios internos de entrega</span>
                    <span className="delivery-notes-privacy">
                        <Lock size={11} className="mr-1" />
                        Solo visible para admin
                    </span>
                </div>

                {isEditingNotes ? (
                    <div className="delivery-notes-editor animate-fade-in">
                        <textarea
                            className="delivery-notes-textarea"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Escribe detalles internos de la entrega (ej. observaciones, incidencias, quién recibió)..."
                            disabled={isSavingNotes}
                            rows={3}
                            autoFocus
                        />
                        <div className="delivery-notes-actions">
                            <button
                                type="button"
                                className="delivery-notes-btn-cancel"
                                onClick={cancelEditNotes}
                                disabled={isSavingNotes}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="delivery-notes-btn-save"
                                onClick={() => saveNotes(notes)}
                                disabled={isSavingNotes}
                            >
                                {isSavingNotes ? (
                                    <>
                                        <Loader2 size={13} className="animate-spin mr-1" />
                                        Guardando...
                                    </>
                                ) : (
                                    'Guardar'
                                )}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div 
                        className="delivery-notes-display-box"
                        onClick={() => setIsEditingNotes(true)}
                        title="Hacer clic para editar comentario"
                    >
                        {notes.trim() ? (
                            <div className="delivery-notes-text-wrapper">
                                <p className="delivery-notes-text">{notes}</p>
                                <span className="delivery-notes-edit-hint">
                                    <Pencil size={11} className="mr-1" /> Editar
                                </span>
                            </div>
                        ) : (
                            <div className="delivery-notes-placeholder">
                                <span>+ Agregar comentario interno o bitácora de entrega</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
