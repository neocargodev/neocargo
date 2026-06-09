/**
 * Unwraps a Supabase join result to a single value.
 * Supabase returns `T | T[]` depending on join cardinality.
 * This normalizes to `T | null`.
 */
export function unwrapJoin<T>(value: T | T[] | null | undefined): T | null {
    if (value == null) return null;
    if (Array.isArray(value)) return value[0] ?? null;
    return value;
}
