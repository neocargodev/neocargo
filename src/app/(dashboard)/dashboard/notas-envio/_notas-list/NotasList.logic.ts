'use client';

import { useState, useMemo } from 'react';
import { useDeliveryNotes } from '@/features/delivery-notes/delivery-notes.hooks';
import type { DeliveryNote } from '@/features/delivery-notes/delivery-notes.types';

export function useNotasListLogic() {
    const { notes, isLoading, error, refresh } = useDeliveryNotes();
    const [searchQuery, setSearchQuery] = useState('');
    const [downloadingNoteId, setDownloadingNoteId] = useState<string | null>(null);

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

    // Download note PDF on-demand
    const handleDownloadPdf = async (note: DeliveryNote) => {
        setDownloadingNoteId(note.id);
        try {
            // Dynamically import react-pdf to keep initial load lightweight
            const { pdf } = await import('@react-pdf/renderer');
            const { PdfDeliveryNote } = await import('@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote');
            
            const doc = PdfDeliveryNote({ note });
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
            console.error('error al descargar el pdf:', err);
        } finally {
            setDownloadingNoteId(null);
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
        refresh,
    };
}
