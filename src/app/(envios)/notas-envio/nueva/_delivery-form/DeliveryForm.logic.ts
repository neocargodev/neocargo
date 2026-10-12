'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSupabase } from '@/hooks/useSupabase';
import { useCreateDeliveryNote } from '@/features/delivery-notes/delivery-notes.hooks';
import { showToast } from '@/components/ui/toast/Toast';
import type { DeliveryItem, DeliveryNote } from '@/features/delivery-notes/delivery-notes.types';
import type { DeliveryFormProps } from './DeliveryForm.types';

export function useDeliveryFormLogic(props?: DeliveryFormProps) {
    const { noteId: propNoteId, mode = 'driver' } = props || {};
    const isAdmin = mode === 'admin';
    const supabase = useSupabase();
    const searchParams = useSearchParams();
    const router = useRouter();
    const noteIdParam = propNoteId || searchParams.get('id');

    const { saveDeliveryNote, isLoading: isSaving } = useCreateDeliveryNote();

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

    const [currentNoteId, setCurrentNoteId] = useState<string | null>(noteIdParam);
    const [form, setForm] = useState(initialFormState);
    const [deliveryNumber, setDeliveryNumber] = useState('ENV-300-2026');
    const [noteStatus, setNoteStatus] = useState<'draft' | 'completed'>('draft');
    const [activeSignatureModal, setActiveSignatureModal] = useState<'entrega' | 'recibe' | 'piloto' | null>(null);
    const [isAutoSaving, setIsAutoSaving] = useState(false);
    const [isPreviewing, setIsPreviewing] = useState(false);

    const isInitialMount = useRef(true);
    const isSavingInProgress = useRef(false);

    // 1. Fetch note if editing an existing draft or note
    const loadNoteById = useCallback(async (id: string) => {
        try {
            const { data, error } = await supabase
                .from('delivery_notes')
                .select('*')
                .eq('id', id)
                .single();

            if (!error && data) {
                setCurrentNoteId(data.id);
                setDeliveryNumber(data.delivery_number);
                setNoteStatus(data.status || 'draft');
                setForm({
                    date: data.date,
                    retiro_entrega: data.retiro_entrega || '',
                    retiro_telefono: data.retiro_telefono || '',
                    retiro_direccion: data.retiro_direccion || '',
                    retiro_unidad: data.retiro_unidad || '',
                    entrega_entrega: data.entrega_entrega || '',
                    entrega_telefono: data.entrega_telefono || '',
                    entrega_direccion: data.entrega_direccion || '',
                    items: Array.isArray(data.items) && data.items.length > 0
                        ? data.items
                        : [{ cantidad: '1', descripcion: '' }],
                    firma_entrega_nombre: data.firma_entrega_nombre || '',
                    firma_entrega_data: data.firma_entrega_data || null,
                    firma_recibe_nombre: data.firma_recibe_nombre || '',
                    firma_recibe_data: data.firma_recibe_data || null,
                    firma_piloto_nombre: data.firma_piloto_nombre || '',
                    firma_piloto_data: data.firma_piloto_data || null,
                });
            }
        } catch (err) {
            console.error('Error al cargar la nota de envío:', err);
        }
    }, [supabase]);

    // 2. Fetch new correlativo for a blank note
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

    useEffect(() => {
        if (noteIdParam) {
            loadNoteById(noteIdParam);
        } else {
            fetchNextNumber();
        }
    }, [noteIdParam, loadNoteById, fetchNextNumber]);

    // 3. Server-side Debounced Auto-save to Supabase
    const hasAnyContent = (formData: typeof form) => {
        return Boolean(
            formData.retiro_entrega?.trim() ||
            formData.retiro_direccion?.trim() ||
            formData.retiro_telefono?.trim() ||
            formData.retiro_unidad?.trim() ||
            formData.entrega_entrega?.trim() ||
            formData.entrega_direccion?.trim() ||
            formData.entrega_telefono?.trim() ||
            formData.items.some(i => i.descripcion.trim() !== '') ||
            formData.firma_entrega_data ||
            formData.firma_recibe_data ||
            formData.firma_piloto_data
        );
    };

    useEffect(() => {
        if (noteStatus === 'completed' && !isAdmin) {
            return;
        }

        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        if (!hasAnyContent(form)) {
            return;
        }

        const timer = setTimeout(async () => {
            if (isSavingInProgress.current) return;
            isSavingInProgress.current = true;
            setIsAutoSaving(true);

            try {
                const saved = await saveDeliveryNote(currentNoteId, {
                    date: form.date,
                    status: noteStatus,
                    retiro_entrega: form.retiro_entrega,
                    retiro_telefono: form.retiro_telefono,
                    retiro_direccion: form.retiro_direccion,
                    retiro_unidad: form.retiro_unidad,
                    entrega_entrega: form.entrega_entrega,
                    entrega_telefono: form.entrega_telefono,
                    entrega_direccion: form.entrega_direccion,
                    items: form.items,
                    firma_entrega_nombre: form.firma_entrega_nombre,
                    firma_entrega_data: form.firma_entrega_data,
                    firma_recibe_nombre: form.firma_recibe_nombre,
                    firma_recibe_data: form.firma_recibe_data,
                    firma_piloto_nombre: form.firma_piloto_nombre,
                    firma_piloto_data: form.firma_piloto_data,
                }, noteStatus);

                if (saved) {
                    if (!currentNoteId) {
                        setCurrentNoteId(saved.id);
                        setDeliveryNumber(saved.delivery_number);
                        if (!isAdmin) {
                            window.history.replaceState(null, '', `/notas-envio/nueva?id=${saved.id}`);
                        }
                    }
                }
            } catch (err) {
                console.error('Error durante el autoguardado:', err);
            } finally {
                setIsAutoSaving(false);
                isSavingInProgress.current = false;
            }
        }, 600);

        return () => clearTimeout(timer);
    }, [form, currentNoteId, noteStatus, saveDeliveryNote, isAdmin]);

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

    // Construct live DeliveryNote object for PDF preview/download
    const previewNote: DeliveryNote = {
        id: currentNoteId || 'preview-temp-id',
        user_id: '',
        delivery_number: deliveryNumber,
        date: form.date,
        status: noteStatus,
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

    // Open PDF directly in a new browser tab (blob URL)
    const handleOpenPreviewTab = async () => {
        setIsPreviewing(true);
        try {
            const { pdf } = await import('@react-pdf/renderer');
            const { PdfDeliveryNote } = await import('@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote');
            
            const doc = PdfDeliveryNote({ note: previewNote });
            const blob = await pdf(doc).toBlob();
            
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
        } catch (err) {
            console.error('Error al generar la vista previa del PDF:', err);
            showToast('error', 'Error al abrir la vista previa del PDF');
        } finally {
            setIsPreviewing(false);
        }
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

    // Finalize / Save:
    // - If Admin: preserves current status ('completed' or 'draft'), updates Supabase, redirects to /dashboard/notas-envio
    // - If Driver: updates status to 'completed', auto-downloads PDF, redirects to /notas-envio
    const handleSaveAndFinalize = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        // Validation
        const validItems = form.items.filter(it => it.descripcion.trim() !== '');
        if (validItems.length === 0) {
            showToast('error', 'Debes ingresar al menos un artículo con descripción');
            return;
        }

        const targetStatus = isAdmin ? noteStatus : 'completed';

        const savedNote = await saveDeliveryNote(
            currentNoteId,
            {
                date: form.date,
                status: targetStatus,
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
            },
            targetStatus
        );

        if (savedNote) {
            if (isAdmin) {
                showToast('success', `Nota de envío ${savedNote.delivery_number} actualizada con éxito`);
                router.push('/dashboard/notas-envio');
            } else {
                showToast('success', `Nota de envío ${savedNote.delivery_number} guardada con éxito`);
                // 1. Trigger automatic download of the PDF
                await triggerPdfDownload(savedNote);
                // 2. Redirect to /notas-envio
                router.push('/notas-envio');
            }
        }
    };

    return {
        isAdmin,
        currentNoteId,
        form,
        deliveryNumber,
        noteStatus,
        isReadOnly: isAdmin ? false : noteStatus === 'completed',
        isSaving,
        isAutoSaving,
        isPreviewing,
        activeSignatureModal,
        previewNote,
        updateField,
        updateItem,
        addItemRow,
        removeItemRow,
        openSignatureModal,
        closeSignatureModal,
        handleSaveSignature,
        handleOpenPreviewTab,
        handleSaveAndFinalize,
        handleCancel: () => router.push('/dashboard/notas-envio'),
        handleManualDownload: () => triggerPdfDownload(previewNote),
    };
}

