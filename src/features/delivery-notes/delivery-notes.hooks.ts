'use client';

import { useState, useCallback, useEffect } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { getErrorMessage } from '@/lib/utils';
import { showToast } from '@/components/ui/toast/Toast';
import type { DeliveryNote, CreateDeliveryNoteInput } from './delivery-notes.types';

export function useDeliveryNotes() {
    const supabase = useSupabase();
    const [notes, setNotes] = useState<DeliveryNote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNotes = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            const { data, error: dbError } = await supabase
                .from('delivery_notes')
                .select('*')
                .eq('user_id', user.id)
                .is('deleted_at', null)
                .order('created_at', { ascending: false });

            if (dbError) throw dbError;

            // Normalize items from DB if they come back as JSON
            const normalizedData: DeliveryNote[] = (data || []).map((note) => ({
                ...note,
                items: Array.isArray(note.items) ? note.items : [],
            }));

            setNotes(normalizedData);
        } catch (err: unknown) {
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, [supabase]);

    const deleteNote = useCallback(async (id: string): Promise<boolean> => {
        try {
            const { error: dbError } = await supabase
                .from('delivery_notes')
                .update({ deleted_at: new Date().toISOString() })
                .eq('id', id);

            if (dbError) throw dbError;

            setNotes(prev => prev.filter(n => n.id !== id));
            showToast('success', 'Nota de envío eliminada');
            return true;
        } catch (err: unknown) {
            const msg = getErrorMessage(err);
            showToast('error', msg || 'Error al eliminar la nota de envío');
            return false;
        }
    }, [supabase]);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    return {
        notes,
        isLoading,
        error,
        refresh: fetchNotes,
        deleteNote,
    };
}

export function useCreateDeliveryNote() {
    const supabase = useSupabase();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createNote = useCallback(async (input: CreateDeliveryNoteInput): Promise<DeliveryNote | null> => {
        setIsLoading(true);
        setError(null);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            // 1. Obtener el número de envío correlativo desde el RPC de base de datos
            const { data: deliveryNumber, error: numError } = await supabase.rpc('generate_delivery_number');
            if (numError) throw numError;
            if (!deliveryNumber) throw new Error('No se pudo generar el número de envío');

            // 2. Insertar la nota de envío
            const { data, error: insertError } = await supabase
                .from('delivery_notes')
                .insert({
                    user_id: user.id,
                    delivery_number: deliveryNumber,
                    date: input.date,
                    retiro_entrega: input.retiro_entrega,
                    retiro_telefono: input.retiro_telefono,
                    retiro_direccion: input.retiro_direccion,
                    retiro_unidad: input.retiro_unidad,
                    entrega_entrega: input.entrega_entrega,
                    entrega_telefono: input.entrega_telefono,
                    entrega_direccion: input.entrega_direccion,
                    items: input.items,
                    firma_entrega_nombre: input.firma_entrega_nombre,
                    firma_entrega_data: input.firma_entrega_data,
                    firma_recibe_nombre: input.firma_recibe_nombre,
                    firma_recibe_data: input.firma_recibe_data,
                    firma_piloto_nombre: input.firma_piloto_nombre,
                    firma_piloto_data: input.firma_piloto_data,
                })
                .select('*')
                .single();

            if (insertError) throw insertError;

            showToast('success', 'Nota de envío creada con éxito');
            return data as DeliveryNote;
        } catch (err: unknown) {
            const msg = getErrorMessage(err);
            setError(msg);
            showToast('error', msg || 'Error al crear la nota de envío');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [supabase]);

    return {
        createNote,
        isLoading,
        error,
    };
}
