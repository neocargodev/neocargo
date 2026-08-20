'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { useCreateDeliveryNote } from '@/features/delivery-notes/delivery-notes.hooks';
import { showToast } from '@/components/ui/toast/Toast';
import type { DeliveryItem, DeliveryNote } from '@/features/delivery-notes/delivery-notes.types';

const DRAFT_STORAGE_KEY = 'neocargo_delivery_draft_v2';

export function useDeliveryFormLogic() {
    const supabase = useSupabase();
    const { createNote, isLoading: isSaving } = useCreateDeliveryNote();

    // Default Date to GMT-6 (Guatemala local time YYYY-MM-DD)
    const getTodayGuatemala = () => {
        const now = new Date();
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        const gtDate = new Date(utc - (3600000 * 6));
        return gtDate.toISOString().split('T')[0];
    };

    const initialFormState = {
        date: getTodayGuatemala(),
        retiro_entrega: '',
        retiro_telefono: '',
        retiro_direccion: '',
        retiro_unidad: '',
        entrega_entrega: '',
        entrega_telefono: '',
        entrega_direccion: '',
        items: [
            { cantidad: '1', descripcion: '' },
            { cantidad: '1', descripcion: '' },
            { cantidad: '1', descripcion: '' },
        ] as DeliveryItem[],
        firma_entrega_nombre: '',
        firma_entrega_data: null as string | null,
        firma_recibe_nombre: '',
        firma_recibe_data: null as string | null,
        firma_piloto_nombre: '',
        firma_piloto_data: null as string | null,
    };

    const [form, setForm] = useState(initialFormState);
    const [deliveryNumber, setDeliveryNumber] = useState('NE-0001');
    const [activeSignatureModal, setActiveSignatureModal] = useState<'entrega' | 'recibe' | 'piloto' | null>(null);
    const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
    const isInitialMount = useRef(true);

    // 1. Fetch next correlativo from DB
    const fetchNextNumber = useCallback(async () => {
        try {
            const { data, error } = await supabase.rpc('generate_delivery_number');
            if (!error && data) {
                setDeliveryNumber(data);
            }
        } catch (err) {
            console.error('Error al generar correlativo:', err);
        }
    }, [supabase]);

    // 2. Load draft from localStorage on mount
    useEffect(() => {
        try {
            const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
            if (savedDraft) {
                const parsed = JSON.parse(savedDraft);
                if (parsed && typeof parsed === 'object') {
                    setForm((prev) => ({
                        ...prev,
                        ...parsed,
                        // Ensure at least 1 item exists
                        items: Array.isArray(parsed.items) && parsed.items.length > 0
                            ? parsed.items
                            : prev.items,
                    }));
                }
            }
        } catch (err) {
            console.error('Error al cargar borrador:', err);
        }

        fetchNextNumber();
    }, [fetchNextNumber]);

    // 3. Auto-save form changes to localStorage (debounced)
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timer = setTimeout(() => {
            try {
                localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
            } catch (err) {
                console.error('Error al guardar borrador en localStorage:', err);
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [form]);

    // Field Updaters
    const updateField = (field: keyof typeof form, value: unknown) => {
        setForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const updateItem = (index: number, field: keyof DeliveryItem, value: string) => {
        setForm(prev => {
            const newItems = [...prev.items];
            newItems[index] = { ...newItems[index], [field]: value };
            return { ...prev, items: newItems };
        });
    };

    const addItemRow = () => {
        setForm(prev => ({
            ...prev,
            items: [...prev.items, { cantidad: '1', descripcion: '' }]
        }));
    };

    const removeItemRow = (index: number) => {
        setForm(prev => {
            if (prev.items.length <= 1) return prev;
            return {
                ...prev,
                items: prev.items.filter((_, i) => i !== index)
            };
        });
    };

    // Signature Modal controls
    const openSignatureModal = (type: 'entrega' | 'recibe' | 'piloto') => {
        setActiveSignatureModal(type);
    };

    const closeSignatureModal = () => {
        setActiveSignatureModal(null);
    };

    const handleSaveSignature = (dataUrl: string) => {
        if (!activeSignatureModal) return;
        if (activeSignatureModal === 'entrega') {
            updateField('firma_entrega_data', dataUrl);
        } else if (activeSignatureModal === 'recibe') {
            updateField('firma_recibe_data', dataUrl);
        } else if (activeSignatureModal === 'piloto') {
            updateField('firma_piloto_data', dataUrl);
        }
        closeSignatureModal();
    };

    const handleClearSignature = (type: 'entrega' | 'recibe' | 'piloto') => {
        if (type === 'entrega') {
            updateField('firma_entrega_data', null);
        } else if (type === 'recibe') {
            updateField('firma_recibe_data', null);
        } else if (type === 'piloto') {
            updateField('firma_piloto_data', null);
        }
    };

    // Construct live DeliveryNote object for PDF preview
    const previewNote: DeliveryNote = {
        id: 'preview-temp-id',
        user_id: '',
        delivery_number: deliveryNumber,
        date: form.date,
        retiro_entrega: form.retiro_entrega,
        retiro_telefono: form.retiro_telefono,
        retiro_direccion: form.retiro_direccion,
        retiro_unidad: form.retiro_unidad,
        entrega_entrega: form.entrega_entrega,
        entrega_telefono: form.entrega_telefono,
        entrega_direccion: form.entrega_direccion,
        items: form.items.filter(it => it.descripcion.trim() !== ''),
        firma_entrega_nombre: form.firma_entrega_nombre,
        firma_entrega_data: form.firma_entrega_data,
        firma_recibe_nombre: form.firma_recibe_nombre,
        firma_recibe_data: form.firma_recibe_data,
        firma_piloto_nombre: form.firma_piloto_nombre,
        firma_piloto_data: form.firma_piloto_data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
    };

    // Trigger PDF download in browser
    const triggerPdfDownload = async (noteToDownload: DeliveryNote) => {
        try {
            const { pdf } = await import('@react-pdf/renderer');
            const { PdfDeliveryNote } = await import('@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote');
            
            const doc = PdfDeliveryNote({ note: noteToDownload });
            const blob = await pdf(doc).toBlob();
            
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Nota_Envio_${noteToDownload.delivery_number}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Error al descargar el PDF automáticamente:', err);
        }
    };

    // Finalize: Save to DB + Auto Download PDF + Reset Draft
    const handleSaveAndFinalize = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        // Validation
        const validItems = form.items.filter(it => it.descripcion.trim() !== '');
        if (validItems.length === 0) {
            showToast('error', 'Debes ingresar al menos un artículo con descripción');
            return;
        }

        const newNote = await createNote({
            date: form.date,
            retiro_entrega: form.retiro_entrega,
            retiro_telefono: form.retiro_telefono,
            retiro_direccion: form.retiro_direccion,
            retiro_unidad: form.retiro_unidad,
            entrega_entrega: form.entrega_entrega,
            entrega_telefono: form.entrega_telefono,
            entrega_direccion: form.entrega_direccion,
            items: validItems,
            firma_entrega_nombre: form.firma_entrega_nombre,
            firma_entrega_data: form.firma_entrega_data,
            firma_recibe_nombre: form.firma_recibe_nombre,
            firma_recibe_data: form.firma_recibe_data,
            firma_piloto_nombre: form.firma_piloto_nombre,
            firma_piloto_data: form.firma_piloto_data,
        });

        if (newNote) {
            // 1. Trigger automatic download of the PDF
            await triggerPdfDownload(newNote);

            // 2. Clear draft from localStorage
            localStorage.removeItem(DRAFT_STORAGE_KEY);

            // 3. Reset form
            setForm({
                ...initialFormState,
                date: getTodayGuatemala(),
            });

            // 4. Fetch fresh next delivery number
            fetchNextNumber();
        }
    };

    return {
        form,
        deliveryNumber,
        isSaving,
        activeSignatureModal,
        isPdfPreviewOpen,
        previewNote,
        updateField,
        updateItem,
        addItemRow,
        removeItemRow,
        openSignatureModal,
        closeSignatureModal,
        handleSaveSignature,
        handleClearSignature,
        setIsPdfPreviewOpen,
        handleSaveAndFinalize,
    };
}
