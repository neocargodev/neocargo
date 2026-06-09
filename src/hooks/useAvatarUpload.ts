'use client';

import { useState, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useImageCompressor } from './useImageCompressor';
import { showToast } from '@/components/ui/toast/Toast';
import {
    ACCEPTED_AVATAR_TYPES,
    AVATAR_MAX_FILE_SIZE,
} from '@/lib/constants/avatars';

interface UseAvatarUploadOptions {
    entityType: string;
    entityId: string;
    tableName: string;
}

interface UseAvatarUploadReturn {
    /** Upload a file to Supabase Storage and update the entity's logo_url */
    upload: (file: File) => Promise<string | null>;
    /** Set a predefined avatar URL directly (for contacts) */
    setPredefinedAvatar: (avatarPath: string) => Promise<string | null>;
    /** Preview URL for the currently selected file (before upload completes) */
    previewUrl: string | null;
    /** Whether an upload is in progress */
    isUploading: boolean;
    /** Whether compression is in progress */
    isCompressing: boolean;
    /** Open the native file picker */
    openFilePicker: () => void;
    /** Ref for the hidden file input */
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    /** Handle file input change event */
    handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    /** Handle drag and drop */
    handleDrop: (e: React.DragEvent) => void;
}

/**
 * Full avatar upload flow:
 * 1. Validates file type & size
 * 2. Compresses via useImageCompressor
 * 3. Uploads to Supabase Storage `avatars/{userId}/{entityType}_{entityId}.webp`
 * 4. Updates entity's logo_url in the database
 * 5. Returns the public URL
 */
export function useAvatarUpload({
    entityType,
    entityId,
    tableName,
}: UseAvatarUploadOptions): UseAvatarUploadReturn {
    const supabase = createClient();
    const { compress, isCompressing } = useImageCompressor();

    const [isUploading, setIsUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const validateFile = useCallback((file: File): boolean => {
        if (!ACCEPTED_AVATAR_TYPES.includes(file.type)) {
            showToast('error', 'formato no válido — solo jpg, png o webp');
            return false;
        }
        if (file.size > AVATAR_MAX_FILE_SIZE) {
            showToast('error', 'imagen demasiado grande — máximo 10 MB');
            return false;
        }
        return true;
    }, []);

    const upload = useCallback(async (file: File): Promise<string | null> => {
        if (!validateFile(file)) return null;

        setIsUploading(true);

        try {
            // 1. Get current user
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                showToast('error', 'sesión no válida — inicia sesión de nuevo');
                return null;
            }

            // 2. Compress
            const { file: processedFile, previewUrl: preview } = await compress(file);
            setPreviewUrl(preview);

            // 3. Upload to Supabase Storage
            const filePath = `${user.id}/${entityType}_${entityId}.webp`;
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, processedFile, {
                    upsert: true,
                    contentType: 'image/webp',
                });

            if (uploadError) throw uploadError;

            // 4. Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);

            // Add cache-buster to force refresh
            const urlWithCacheBust = `${publicUrl}?v=${Date.now()}`;

            // 5. Update entity in database
            const { error: updateError } = await supabase
                .from(tableName)
                .update({ logo_url: urlWithCacheBust })
                .eq('id', entityId);

            if (updateError) throw updateError;

            showToast('success', 'avatar actualizado');
            return urlWithCacheBust;
        } catch (err) {
            console.error('Avatar upload failed:', err);
            showToast('error', 'error al subir el avatar — intenta de nuevo');
            setPreviewUrl(null);
            return null;
        } finally {
            setIsUploading(false);
        }
    }, [compress, entityId, entityType, supabase, tableName, validateFile]);

    const setPredefinedAvatar = useCallback(async (avatarPath: string): Promise<string | null> => {
        setIsUploading(true);
        setPreviewUrl(avatarPath);

        try {
            const { error: updateError } = await supabase
                .from(tableName)
                .update({ logo_url: avatarPath })
                .eq('id', entityId);

            if (updateError) throw updateError;

            showToast('success', 'avatar actualizado');
            return avatarPath;
        } catch (err) {
            console.error('Avatar selection failed:', err);
            showToast('error', 'error al guardar el avatar');
            setPreviewUrl(null);
            return null;
        } finally {
            setIsUploading(false);
        }
    }, [entityId, supabase, tableName]);

    const openFilePicker = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) upload(file);
        // Reset input so the same file can be selected again
        if (fileInputRef.current) fileInputRef.current.value = '';
    }, [upload]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files[0];
        if (file) upload(file);
    }, [upload]);

    return {
        upload,
        setPredefinedAvatar,
        previewUrl,
        isUploading,
        isCompressing,
        openFilePicker,
        fileInputRef,
        handleFileChange,
        handleDrop,
    };
}
