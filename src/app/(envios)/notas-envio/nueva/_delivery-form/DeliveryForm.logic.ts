'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { useCreateDeliveryNote } from '@/features/delivery-notes/delivery-notes.hooks';
import type { DeliveryNote, DeliveryItem } from '@/features/delivery-notes/delivery-notes.types';
import type { DeliveryFormState } from './DeliveryForm.types';

// Helper to get Guatemala Date (GMT-6)
export function getGuatemalaDate() {
    const d = new Date();
    const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
    const guatemalaOffset = -6;
    const gtDate = new Date(utc + (3600000 * guatemalaOffset));
    
    const yyyy = gtDate.getFullYear();
    const mm = String(gtDate.getMonth() + 1).padStart(2, '0');
    const dd = String(gtDate.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

const initialFormState = (): DeliveryFormState => ({
    date: getGuatemalaDate(),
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
    ],
    firma_entrega_nombre: '',
    firma_entrega_data: null,
    firma_recibe_nombre: '',
    firma_recibe_data: null,
    firma_piloto_nombre: '',
    firma_piloto_data: null,
});

export type DeliveryStep = 'form' | 'preview' | 'success';

export function useDeliveryFormLogic() {
    const supabase = useSupabase();
    const { createNote, isLoading: isSaving, error: saveError } = useCreateDeliveryNote();

    const [step, setStep] = useState<DeliveryStep>('form');
    const [form, setForm] = useState<DeliveryFormState>(initialFormState());
    const [deliveryNumber, setDeliveryNumber] = useState<string>('cargando...');
    const [createdNote, setCreatedNote] = useState<DeliveryNote | null>(null);

    // Fetch the next sequential delivery note number
    const loadNextNumber = useCallback(async () => {
        try {
            const { data, error } = await supabase.rpc('generate_delivery_number');
            if (error) throw error;
            if (data) setDeliveryNumber(data);
        } catch {
            setDeliveryNumber('ENV-001-2026');
        }
    }, [supabase]);

    useEffect(() => {
        loadNextNumber();
    }, [loadNextNumber]);

    const updateField = <K extends keyof DeliveryFormState>(key: K, value: DeliveryFormState[K]) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    // Item rows handlers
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

    // Go to preview mode
    const handleGoToPreview = (e: React.FormEvent) => {
        e.preventDefault();
        setStep('preview');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Go back to edit mode
    const handleBackToEdit = () => {
        setStep('form');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Finalize and reset form back to blank
    const handleFinalize = async () => {
        setForm(initialFormState());
        setCreatedNote(null);
        setStep('form');
        await loadNextNumber();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Save note to database
    const handleSaveNote = async () => {
        const filteredItems = form.items.filter(item => item.descripcion.trim() !== '');

        const inputData = {
            ...form,
            items: filteredItems.length > 0 ? filteredItems : [{ cantidad: '1', descripcion: 'Envío general' }],
            firma_entrega_data: form.firma_entrega_data || '',
            firma_recibe_data: form.firma_recibe_data || '',
            firma_piloto_data: form.firma_piloto_data || '',
        };

        const result = await createNote(inputData);
        if (result) {
            setCreatedNote(result);
            setStep('success');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return {
        step,
        form,
        deliveryNumber,
        isSaving,
        saveError,
        createdNote,
        updateField,
        updateItem,
        addItemRow,
        removeItemRow,
        handleGoToPreview,
        handleBackToEdit,
        handleSaveNote,
        handleFinalize,
    };
}
