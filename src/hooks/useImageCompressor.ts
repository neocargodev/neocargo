'use client';

import { useState, useCallback } from 'react';
import {
    AVATAR_COMPRESS_THRESHOLD,
    AVATAR_MAX_DIMENSION,
    AVATAR_WEBP_QUALITY,
} from '@/lib/constants/avatars';

interface CompressResult {
    file: File;
    previewUrl: string;
}

/**
 * Canvas-based image compressor hook.
 * Zero external dependencies — uses OffscreenCanvas when available, falls back to <canvas>.
 *
 * Rules:
 * - If original ≤ 300 KB → skip compression (keep original).
 * - Resize to max 512×512 px (maintaining aspect ratio, cover-crop to square).
 * - Output WebP at quality ~82%.
 */
export function useImageCompressor() {
    const [isCompressing, setIsCompressing] = useState(false);

    const compress = useCallback(async (file: File): Promise<CompressResult> => {
        // Skip compression for small files, but still generate preview
        if (file.size <= AVATAR_COMPRESS_THRESHOLD) {
            const previewUrl = URL.createObjectURL(file);
            return { file, previewUrl };
        }

        setIsCompressing(true);

        try {
            const bitmap = await createImageBitmap(file);
            const { width, height } = bitmap;

            // Calculate cover-crop dimensions (square)
            const outputSize = Math.min(AVATAR_MAX_DIMENSION, Math.min(width, height));

            // Source crop (center)
            const cropSize = Math.min(width, height);
            const sx = (width - cropSize) / 2;
            const sy = (height - cropSize) / 2;

            const canvas = document.createElement('canvas');
            canvas.width = outputSize;
            canvas.height = outputSize;

            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas 2D context not available');

            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Draw cropped & resized
            ctx.drawImage(bitmap, sx, sy, cropSize, cropSize, 0, 0, outputSize, outputSize);
            bitmap.close();

            // Convert to WebP blob
            const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob(
                    (b) => (b ? resolve(b) : reject(new Error('Failed to compress image'))),
                    'image/webp',
                    AVATAR_WEBP_QUALITY
                );
            });

            const compressedFile = new File([blob], 'avatar.webp', { type: 'image/webp' });
            const previewUrl = URL.createObjectURL(compressedFile);

            return { file: compressedFile, previewUrl };
        } finally {
            setIsCompressing(false);
        }
    }, []);

    return { compress, isCompressing };
}

/**
 * Compresses a receipt image file (preserving original aspect ratio)
 * by resizing it to a maximum dimension of 1920px (Full HD) and quality of ~82%.
 * Used to automatically downscale images exceeding the 5MB upload limit.
 */
export async function compressReceiptImage(file: File): Promise<File> {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;

    const MAX_DIM = 1920;
    let newWidth = width;
    let newHeight = height;

    if (width > MAX_DIM || height > MAX_DIM) {
        if (width > height) {
            newWidth = MAX_DIM;
            newHeight = Math.round((height * MAX_DIM) / width);
        } else {
            newHeight = MAX_DIM;
            newWidth = Math.round((width * MAX_DIM) / height);
        }
    }

    const canvas = document.createElement('canvas');
    canvas.width = newWidth;
    canvas.height = newHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(bitmap, 0, 0, newWidth, newHeight);
    bitmap.close();

    const quality = 0.82;
    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to compress image'))),
            file.type === 'image/png' ? 'image/png' : 'image/jpeg',
            quality
        );
    });

    const fileExt = file.name.split('.').pop() || 'jpg';
    const newName = file.name.replace(/\.[^/.]+$/, `.${fileExt}`);

    return new File([blob], newName, { type: blob.type });
}

