/**
 * Converts a string to Title Case.
 * Example: "filmación corporativa pequeña" -> "Filmación Corporativa Pequeña"
 */
export function toTitleCase(str: string): string {
    if (!str) return '';
    return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}
