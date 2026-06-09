'use client';

import { useState, useEffect } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { getErrorMessage } from '@/lib/utils';

export interface Entity {
    id: string;
    name: string;
}

function useEntities(table: 'brands' | 'agencies' | 'contacts') {
    const [data, setData] = useState<Entity[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const supabase = useSupabase();

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) throw new Error('No hay sesión activa');

                const { data: result, error: supabaseError } = await supabase
                    .from(table)
                    .select('id, name')
                    .eq('user_id', user.id)
                    .order('name', { ascending: true });

                if (supabaseError) throw supabaseError;
                setData(result || []);
            } catch (err: unknown) {
                const message = getErrorMessage(err);
                setError(message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [table, supabase]);

    /** Create a new entity on the fly and add it to the local list */
    const createEntity = async (name: string): Promise<Entity | null> => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No hay sesión activa');

            const { data: result, error: supabaseError } = await supabase
                .from(table)
                .insert({ name: name.trim(), user_id: user.id })
                .select('id, name')
                .single();

            if (supabaseError) throw supabaseError;
            if (result) {
                setData(prev => [...prev, result].sort((a, b) => a.name.localeCompare(b.name)));
            }
            return result;
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            setError(message);
            return null;
        }
    };

    return { data, isLoading, error, createEntity };
}

export const useBrands = () => useEntities('brands');
export const useAgencies = () => useEntities('agencies');
export const useContacts = () => useEntities('contacts');
