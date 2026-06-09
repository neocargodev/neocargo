'use client';

import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import { getErrorMessage } from '@/lib/utils';
import { validateDirectoryEntity } from '@/lib/utils/validation';

type EntityTable = 'brands' | 'agencies' | 'contacts';
type EntityType = 'agencia' | 'marca' | 'contacto';

interface EntityPayload {
    type?: EntityType;
    name: string;
    email?: string;
    phone?: string;
    notes?: string;
    address?: string;
}

export function useDirectoryMutations(onSuccess?: () => void) {
    const supabase = useSupabase();

    const getTable = (type: EntityType): EntityTable => {
        switch (type) {
            case 'agencia': return 'agencies';
            case 'marca': return 'brands';
            case 'contacto': return 'contacts';
        }
    };

    const createEntity = async (type: EntityType, payload: EntityPayload) => {
        try {
            const errors = validateDirectoryEntity({ name: payload.name, email: payload.email });
            if (errors.length > 0) {
                showToast('error', errors[0].message);
                return;
            }

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            const table = getTable(type);
            const { type: _type, ...insertPayload } = payload as EntityPayload & { type?: string };
            void _type;
            const { error } = await supabase.from(table).insert({ ...insertPayload, user_id: user.id });
            if (error) throw error;

            showToast('success', `${type} creada exitosamente`);
            onSuccess?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `Error: ${message}`);
        }
    };

    const updateEntity = async (type: EntityType, id: string, payload: Partial<EntityPayload>) => {
        try {
            const nextType = payload.type ?? type;
            const table = getTable(type);
            const nextTable = getTable(nextType);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            const { type: _type, ...updatePayload } = payload as Partial<EntityPayload> & { type?: string };
            void _type;

            if (type !== nextType) {
                const sharedPayload = {
                    id,
                    user_id: user.id,
                    name: updatePayload.name,
                    email: updatePayload.email,
                    phone: updatePayload.phone,
                    notes: updatePayload.notes,
                    address: updatePayload.address,
                };

                const targetPayload = nextType === 'marca'
                    ? {
                        id: sharedPayload.id,
                        user_id: sharedPayload.user_id,
                        name: sharedPayload.name,
                        notes: sharedPayload.notes,
                    }
                    : nextType === 'agencia'
                        ? sharedPayload
                        : {
                            id: sharedPayload.id,
                            user_id: sharedPayload.user_id,
                            name: sharedPayload.name,
                            email: sharedPayload.email,
                            phone: sharedPayload.phone,
                            notes: sharedPayload.notes,
                        };

                const { error: insertError } = await supabase.from(nextTable).insert(targetPayload);
                if (insertError) throw insertError;

                const quoteColumnMap = {
                    agencia: 'agency_id',
                    marca: 'brand_id',
                    contacto: 'contact_id',
                } as const;

                const previousColumn = quoteColumnMap[type];
                const nextColumn = quoteColumnMap[nextType];
                const { error: quotesError } = await supabase
                    .from('quotes')
                    .update({
                        [previousColumn]: null,
                        [nextColumn]: id,
                    })
                    .eq('user_id', user.id)
                    .eq(previousColumn, id);
                if (quotesError) throw quotesError;

                const { error: deleteError } = await supabase.from(table).delete().eq('id', id);
                if (deleteError) throw deleteError;

                showToast('success', `${nextType} actualizada`);
                onSuccess?.();
                return;
            }

            const { error } = await supabase.from(table).update(updatePayload).eq('id', id);
            if (error) throw error;

            showToast('success', `${nextType} actualizada`);
            onSuccess?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `Error: ${message}`);
        }
    };

    const deleteEntity = async (type: EntityType, id: string) => {
        try {
            const table = getTable(type);
            const { error } = await supabase.from(table).delete().eq('id', id);
            if (error) throw error;

            showToast('success', `${type} eliminada`);
            onSuccess?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            showToast('error', `Error: ${message}`);
        }
    };

    return { createEntity, updateEntity, deleteEntity };
}