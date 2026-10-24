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
                .select('id, user_id, delivery_number, date, status, retiro_entrega, retiro_telefono, retiro_direccion, retiro_unidad, entrega_entrega, entrega_telefono, entrega_direccion, items, firma_entrega_nombre, firma_recibe_nombre, firma_piloto_nombre, created_at, updated_at, deleted_at')
                .eq('user_id', user.id)
                .is('deleted_at', null)
                .order('created_at', { ascending: false });

            if (dbError) throw dbError;

            // Normalize items and status from DB
            const normalizedData: DeliveryNote[] = (data || []).map((note) => ({
                ...note,
                status: (note.status as 'draft' | 'completed') || 'completed',
                items: Array.isArray(note.items) ? note.items : [],
                firma_entrega_data: null,
                firma_recibe_data: null,
                firma_piloto_data: null,
            }));

            setNotes(normalizedData);
        } catch (err: unknown) {
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, [supabase]);

    const getNoteById = useCallback(async (id: string): Promise<DeliveryNote | null> => {
        try {
            const { data, error: dbError } = await supabase
                .from('delivery_notes')
                .select('*')
                .eq('id', id)
                .single();

            if (dbError) throw dbError;
            return {
                ...data,
                status: (data.status as 'draft' | 'completed') || 'completed',
                items: Array.isArray(data.items) ? data.items : [],
            } as DeliveryNote;
        } catch (err: unknown) {
            console.error('Error al obtener la nota de entrega:', err);
            return null;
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
        getNoteById,
        deleteNote,
    };
}

export function useCreateDeliveryNote() {
    const supabase = useSupabase();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Create or update a delivery note (handles both draft and completed notes)
    const saveDeliveryNote = useCallback(async (
        noteId: string | null,
        input: CreateDeliveryNoteInput,
        status: 'draft' | 'completed' = 'draft'
    ): Promise<DeliveryNote | null> => {
        setIsLoading(true);
        setError(null);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            if (noteId) {
                // Update existing record
                const { data, error: updateError } = await supabase
                    .from('delivery_notes')
                    .update({
                        date: input.date,
                        status: status,
                        retiro_entrega: input.retiro_entrega,
                        retiro_telefono: input.retiro_telefono,
                        retiro_direccion: input.retiro_direccion,
                        retiro_unidad: input.retiro_unidad,
                        entrega_entrega: input.entrega_entrega,
                        entrega_telefono: input.entrega_telefono,
                        entrega_direccion: input.entrega_direccion,
                        items: input.items || [],
                        firma_entrega_nombre: input.firma_entrega_nombre,
                        firma_entrega_data: input.firma_entrega_data,
                        firma_recibe_nombre: input.firma_recibe_nombre,
                        firma_recibe_data: input.firma_recibe_data,
                        firma_piloto_nombre: input.firma_piloto_nombre,
                        firma_piloto_data: input.firma_piloto_data,
                        updated_at: new Date().toISOString(),
                    })
                    .eq('id', noteId)
                    .select('*')
                    .single();

                if (updateError) throw updateError;
                return {
                    ...data,
                    status: (data.status as 'draft' | 'completed') || status,
                    items: Array.isArray(data.items) ? data.items : [],
                } as DeliveryNote;
            } else {
                // Generate correlativo and insert new record
                const { data: deliveryNumber, error: numError } = await supabase.rpc('generate_delivery_number');
                if (numError) throw numError;
                if (!deliveryNumber) throw new Error('No se pudo generar el número de envío');

                const { data, error: insertError } = await supabase
                    .from('delivery_notes')
                    .insert({
                        user_id: user.id,
                        delivery_number: deliveryNumber,
                        date: input.date,
                        status: status,
                        retiro_entrega: input.retiro_entrega,
                        retiro_telefono: input.retiro_telefono,
                        retiro_direccion: input.retiro_direccion,
                        retiro_unidad: input.retiro_unidad,
                        entrega_entrega: input.entrega_entrega,
                        entrega_telefono: input.entrega_telefono,
                        entrega_direccion: input.entrega_direccion,
                        items: input.items || [],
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
                return {
                    ...data,
                    status: (data.status as 'draft' | 'completed') || status,
                    items: Array.isArray(data.items) ? data.items : [],
                } as DeliveryNote;
            }
        } catch (err: unknown) {
            const msg = getErrorMessage(err);
            setError(msg);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [supabase]);

    return {
        saveDeliveryNote,
        isLoading,
        error,
    };
}
