import { createServerClient } from '@supabase/ssr';
import { NextRequest } from 'next/server';
import { getSupabaseUrl, getSupabaseAnonKey } from '@/lib/env';

/**
 * Returns true if the request comes from an authenticated (admin) user.
 *
 * Uses the anon-key SSR client to read the session cookie — never the
 * service-role key, because that bypasses RLS and skips cookie auth.
 */
export async function isAuthenticatedUser(request: NextRequest): Promise<boolean> {
    try {
        const supabaseAuth = createServerClient(
            getSupabaseUrl(),
            getSupabaseAnonKey(),
            {
                cookies: {
                    getAll() {
                        return request.cookies.getAll();
                    },
                    setAll() {},
                },
            },
        );
        const { data: { user } } = await supabaseAuth.auth.getUser();
        return !!user;
    } catch {
        return false;
    }
}
