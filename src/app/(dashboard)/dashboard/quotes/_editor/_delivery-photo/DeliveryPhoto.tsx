'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Trash2, Loader2, Eye, X } from 'lucide-react';
import { useDeliveryPhotoLogic } from './DeliveryPhoto.logic';
import type { DeliveryPhotoProps } from './DeliveryPhoto.types';
import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import './DeliveryPhoto.styles.css';

export function DeliveryPhoto({ quoteId, initialPhotoUrl, onPhotoUploaded }: DeliveryPhotoProps) {
    const { 
        photoUrl, 
        isUploading, 
        isImageLoading, 
        setIsImageLoading, 
        uploadPhoto, 
        deletePhoto 
    } = useDeliveryPhotoLogic(
        quoteId,
        initialPhotoUrl,
        onPhotoUploaded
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
    );
}
