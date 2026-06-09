'use client';

import { useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * Returns a stable Supabase browser client reference.
 * Since createBrowserClient internally uses a singleton, this is safe
 * but provides a stable reference for dependency arrays.
 */
export function useSupabase() {
    return useMemo(() => createClient(), []);
}
