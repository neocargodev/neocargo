'use client';

import { useState, useCallback, useEffect } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import { getErrorMessage } from '@/lib/utils';
import { compressReceiptImage } from '@/hooks/useImageCompressor';

export function useDeliveryPhotoLogic(
    quoteId: string,
    initialPhotoUrl: string | null,
    initialNotes: string | null,
    onPhotoUploaded: (url: string | null) => void,
    onNotesUpdated?: (notes: string | null) => void
) {
    const supabase = useSupabase();
    const [photoUrl, setPhotoUrl] = useState<string | null>(initialPhotoUrl);
    const [isUploading, setIsUploading] = useState(false);
    const [isImageLoading, setIsImageLoading] = useState(!!initialPhotoUrl);

    // Notes states
    const [notes, setNotes] = useState<string>(initialNotes || '');
    const [isEditingNotes, setIsEditingNotes] = useState(false);
    const [isSavingNotes, setIsSavingNotes] = useState(false);

    // Sync state with props when parent loads the data
    useEffect(() => {
        setPhotoUrl(initialPhotoUrl);
        if (initialPhotoUrl) {
            setIsImageLoading(true);
        } else {
            setIsImageLoading(false);
        }
    }, [initialPhotoUrl]);

    // Sync notes state with props when not editing
    useEffect(() => {
        if (!isEditingNotes) {
            setNotes(initialNotes || '');
        }
    }, [initialNotes, isEditingNotes]);

    const uploadPhoto = useCallback(async (file: File) => {
        // Validate it's an image
        if (!file.type.startsWith('image/')) {
            showToast('error', 'el archivo debe ser una imagen');
            return;
        }

        setIsUploading(true);
        try {
            let fileToUpload = file;

            // Automatically compress in the background if size exceeds 5MB
            if (file.size > 5 * 1024 * 1024) {
                try {
                    fileToUpload = await compressReceiptImage(file);
                } catch (compressErr) {
                    console.error('Failed to compress receipt image, trying original', compressErr);
                }
            }

            const formData = new FormData();
            formData.append('file', fileToUpload);

            const res = await fetch(`/api/quotes/${quoteId}/delivery-photo`, {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'error al subir fotografía');
            }

            const data = await res.json();
            const photoKey = data.url; // This is the R2 key

            setIsImageLoading(true); // Keep loading state until img.onLoad fires
            setPhotoUrl(photoKey);
            onPhotoUploaded(photoKey);
            showToast('success', 'comprobante de entrega subido correctamente');
        } catch (err: unknown) {
            const msg = getErrorMessage(err);
            showToast('error', `error al subir fotografía: ${msg.toLowerCase()}`);
            setIsImageLoading(false);
        } finally {
            setIsUploading(false);
        }
    }, [quoteId, onPhotoUploaded]);

    const deletePhoto = useCallback(async () => {
        setIsUploading(true);
        try {
            const res = await fetch(`/api/quotes/${quoteId}/delivery-photo`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'error al remover fotografía');
            }

            setPhotoUrl(null);
            onPhotoUploaded(null);
            setIsImageLoading(false);
            showToast('success', 'comprobante de entrega removido');
        } catch (err: unknown) {
            const msg = getErrorMessage(err);
            showToast('error', `error al remover fotografía: ${msg.toLowerCase()}`);
        } finally {
            setIsUploading(false);
        }
    }, [quoteId, onPhotoUploaded]);

    const saveNotes = useCallback(async (text: string) => {
        setIsSavingNotes(true);
        try {
            const res = await fetch(`/api/quotes/${quoteId}/delivery-notes`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ notes: text.trim() }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'error al guardar comentario');
            }

            const data = await res.json();
            setNotes(data.deliveryNotes || '');
            if (onNotesUpdated) {
                onNotesUpdated(data.deliveryNotes || null);
            }
            setIsEditingNotes(false);
            showToast('success', 'comentario interno guardado');
        } catch (err: unknown) {
            const msg = getErrorMessage(err);
            showToast('error', `error al guardar comentario: ${msg.toLowerCase()}`);
        } finally {
            setIsSavingNotes(false);
        }
    }, [quoteId, onNotesUpdated]);

    const cancelEditNotes = useCallback(() => {
        setNotes(initialNotes || '');
        setIsEditingNotes(false);
    }, [initialNotes]);

    return {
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
        cancelEditNotes,
    };
}
