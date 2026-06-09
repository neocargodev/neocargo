/**
 * Validated environment variables (public — safe for client and server).
 *
 * IMPORTANT: Next.js inlines NEXT_PUBLIC_* vars at build time via static
 * string replacement. Dynamic access like `process.env[key]` does NOT work
 * on the client — the literal `process.env.NEXT_PUBLIC_X` must appear in
 * source so the compiler can substitute it. That's why each getter below
 * references the full literal instead of delegating to a generic helper.
 */

let _url: string | undefined;
let _key: string | undefined;

export function getSupabaseUrl(): string {
    if (!_url) {
        const value = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (!value) {
            throw new Error(
                '[ENV] Variable de entorno "NEXT_PUBLIC_SUPABASE_URL" es requerida pero no está definida. ' +
                'Verifica tu archivo .env.local o las variables de Vercel.'
            );
        }
        _url = value;
    }
    return _url;
}

export function getSupabaseAnonKey(): string {
    if (!_key) {
        const value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        if (!value) {
            throw new Error(
                '[ENV] Variable de entorno "NEXT_PUBLIC_SUPABASE_ANON_KEY" es requerida pero no está definida. ' +
                'Verifica tu archivo .env.local o las variables de Vercel.'
            );
        }
        _key = value;
    }
    return _key;
}
