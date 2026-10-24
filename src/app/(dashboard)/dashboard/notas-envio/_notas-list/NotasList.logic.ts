'use client';

import { useState, useMemo } from 'react';
import { useDeliveryNotes } from '@/features/delivery-notes/delivery-notes.hooks';
import type { DeliveryNote } from '@/features/delivery-notes/delivery-notes.types';

export function useNotasListLogic() {
    const { notes, isLoading, error, refresh, deleteNote, getNoteById } = useDeliveryNotes();
    const [searchQuery, setSearchQuery] = useState('');
    const [downloadingNoteId, setDownloadingNoteId] = useState<string | null>(null);
    const [previewingNoteId, setPreviewingNoteId] = useState<string | null>(null);
    const [noteToDelete, setNoteToDelete] = useState<DeliveryNote | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Filter notes by search query
    const filteredNotes = useMemo(() => {
        if (!searchQuery.trim()) return notes;
        const lowerQuery = searchQuery.toLowerCase();
        return notes.filter(note => 
            note.delivery_number.toLowerCase().includes(lowerQuery) ||
            (note.retiro_entrega?.toLowerCase().includes(lowerQuery) || false) ||
            (note.entrega_entrega?.toLowerCase().includes(lowerQuery) || false) ||
            (note.retiro_direccion?.toLowerCase().includes(lowerQuery) || false) ||
            (note.entrega_direccion?.toLowerCase().includes(lowerQuery) || false) ||
            (note.retiro_unidad?.toLowerCase().includes(lowerQuery) || false)
        );
    }, [notes, searchQuery]);

    // Helper to ensure full note data (including signatures) is loaded on demand
    const resolveFullNote = async (note: DeliveryNote): Promise<DeliveryNote> => {
        if (note.firma_entrega_data || note.firma_recibe_data || note.firma_piloto_data) {
            return note;
        }
        const fullNote = await getNoteById(note.id);
        return fullNote || note;
    };

    // Download note PDF on-demand
    const handleDownloadPdf = async (note: DeliveryNote) => {
        setDownloadingNoteId(note.id);
        try {
            const noteToRender = await resolveFullNote(note);

            // Dynamically import react-pdf to keep initial load lightweight
            const { pdf } = await import('@react-pdf/renderer');
            const { PdfDeliveryNote } = await import('@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote');
            
            const doc = PdfDeliveryNote({ note: noteToRender });
            const blob = await pdf(doc).toBlob();
            
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Nota_Envio_${note.delivery_number}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Error al descargar el PDF:', err);
        } finally {
            setDownloadingNoteId(null);
        }
    };

    // Open PDF preview directly in a new browser tab on-demand
    const handleOpenPreviewTab = async (note: DeliveryNote) => {
        setPreviewingNoteId(note.id);
        try {
            const noteToRender = await resolveFullNote(note);

            const { pdf } = await import('@react-pdf/renderer');
            const { PdfDeliveryNote } = await import('@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote');
            
            const doc = PdfDeliveryNote({ note: noteToRender });
            const blob = await pdf(doc).toBlob();
            
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
        } catch (err) {
            console.error('Error al previsualizar el PDF:', err);
        } finally {
            setPreviewingNoteId(null);
        }
    };

    const openDeleteModal = (note: DeliveryNote) => {
        setNoteToDelete(note);
    };

    const closeDeleteModal = () => {
        if (isDeleting) return;
        setNoteToDelete(null);
    };

    const handleConfirmDelete = async () => {
        if (!noteToDelete) return;
        setIsDeleting(true);
        try {
            const success = await deleteNote(noteToDelete.id);
            if (success) {
                setNoteToDelete(null);
            }
        } finally {
            setIsDeleting(false);
        }
    };

    return {
        notes: filteredNotes,
        isLoading,
        error,
        searchQuery,
        setSearchQuery,
        downloadingNoteId,
        handleDownloadPdf,
        previewingNoteId,
        handleOpenPreviewTab,
        noteToDelete,
        isDeleting,
        openDeleteModal,
        closeDeleteModal,
        handleConfirmDelete,
        refresh,
    };
}
