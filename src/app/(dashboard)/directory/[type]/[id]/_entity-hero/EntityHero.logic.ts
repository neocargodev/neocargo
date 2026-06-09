'use client';

import { useState } from 'react';
import { useAvatarUpload } from '@/hooks/useAvatarUpload';

const TYPE_TO_TABLE: Record<string, string> = {
    brand: 'brands',
    agency: 'agencies',
    contact: 'contacts',
};

interface UseEntityHeroLogicOptions {
    entityId: string;
    entityType: 'brand' | 'agency' | 'contact';
    onAvatarChange?: (newUrl: string) => void;
}

export function useEntityHeroLogic({
    entityId,
    entityType,
    onAvatarChange,
}: UseEntityHeroLogicOptions = { entityId: '', entityType: 'brand' }) {
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);

    const tableName = TYPE_TO_TABLE[entityType] || 'brands';
    const isUploadType = entityType === 'brand' || entityType === 'agency';

    const {
        upload,
        setPredefinedAvatar,
        previewUrl,
        isUploading,
        isCompressing,
        openFilePicker,
        fileInputRef,
    } = useAvatarUpload({
        entityType,
        entityId,
        tableName,
    });

    const handleCopy = async (text: string, field: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(field);
            setTimeout(() => {
                setCopiedField(null);
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    const handleAvatarClick = () => {
        if (isUploadType) {
            openFilePicker();
        } else {
            setIsSelectorOpen(true);
        }
    };

    const handleAvatarSelect = async (avatarSrc: string) => {
        const result = await setPredefinedAvatar(avatarSrc);
        if (result && onAvatarChange) {
            onAvatarChange(result);
        }
    };

    const handleAvatarUploaded = async (file: File) => {
        const result = await upload(file);
        if (result && onAvatarChange) {
            onAvatarChange(result);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        setIsDragOver(false);
        if (!isUploadType) return;

        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files[0];
        if (file) handleAvatarUploaded(file);
    };

    const handleDragOver = (e: React.DragEvent) => {
        if (!isUploadType) return;
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleAvatarUploaded(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return {
        copiedField,
        handleCopy,
        // Avatar
        handleAvatarClick,
        handleAvatarSelect,
        handleDrop,
        handleDragOver,
        handleDragLeave,
        handleFileInputChange,
        fileInputRef,
        previewUrl,
        isUploading,
        isCompressing,
        isDragOver,
        isUploadType,
        isSelectorOpen,
        setIsSelectorOpen,
    };
}
