/**
 * Formats a date relative to now in Spanish.
 *
 * @param date  - ISO string or Date
 * @param casing - 'lowercase' returns short format (e.g. "hace 5h"),
 *                 'uppercase' returns long format in caps (e.g. "HACE 5 HORAS").
 *                 Defaults to 'lowercase'.
 */
export function formatRelativeTime(
    date: string | Date,
    casing: 'lowercase' | 'uppercase' = 'lowercase'
): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const diffMs = Date.now() - dateObj.getTime();
    const diffH = Math.floor(diffMs / (1000 * 60 * 60));
    const diffD = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    let result: string;

    if (diffH < 1) {
        result = 'hace un momento';
    } else if (diffH < 24) {
        result = casing === 'lowercase'
            ? `hace ${diffH}h`
            : `hace ${diffH} hora${diffH !== 1 ? 's' : ''}`;
    } else if (diffD === 1) {
        result = 'ayer';
    } else if (diffD < 7) {
        result = `hace ${diffD} días`;
    } else {
        result = dateObj.toLocaleDateString('es-GT', { day: '2-digit', month: 'short' });
    }

    return casing === 'uppercase' ? result.toUpperCase() : result;
}
