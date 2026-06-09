const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Validates that a string is a well-formed UUID.
 * Returns true if valid, false otherwise.
 */
export function isValidUUID(value: string): boolean {
    return UUID_REGEX.test(value);
}
