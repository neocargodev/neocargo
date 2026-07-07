'use client';

import { useState, useCallback, useEffect } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import { getErrorMessage } from '@/lib/utils';
import { compressReceiptImage } from '@/hooks/useImageCompressor';

export function useDeliveryPhotoLogic(
    quoteId: string,
    initialPhotoUrl: string | null,
    onPhotoUploaded: (url: string | null) => void
) {
    const supabase = useSupabase();
    const [photoUrl, setPhotoUrl] = useState<string | null>(initialPhotoUrl);
    const [isUploading, setIsUploading] = useState(false);
    const [isImageLoading, setIsImageLoading] = useState(!!initialPhotoUrl);

    // Sync state with props when parent loads the data
    useEffect(() => {
        setPhotoUrl(initialPhotoUrl);
        if (initialPhotoUrl) {
            setIsImageLoading(true);
        } else {
            setIsImageLoading(false);
        }
    }, [initialPhotoUrl]);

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

    return {
        photoUrl,
        isUploading,
        isImageLoading,
        setIsImageLoading,
        uploadPhoto,
        deletePhoto,
    };
}
