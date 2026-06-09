/**
 * Predefined avatar options for contacts/persons.
 * These are static WebP images served from public/avatars/.
 */
export const PREDEFINED_AVATARS = [
    { id: 'avatar-1', src: '/avatars/avatar-1.webp', label: 'avatar 1' },
    { id: 'avatar-2', src: '/avatars/avatar-2.webp', label: 'avatar 2' },
    { id: 'avatar-3', src: '/avatars/avatar-3.webp', label: 'avatar 3' },
    { id: 'avatar-4', src: '/avatars/avatar-4.webp', label: 'avatar 4' },
    { id: 'avatar-5', src: '/avatars/avatar-5.webp', label: 'avatar 5' },
    { id: 'avatar-6', src: '/avatars/avatar-6.webp', label: 'avatar 6' },
    { id: 'avatar-7', src: '/avatars/avatar-7.webp', label: 'avatar 7' },
    { id: 'avatar-8', src: '/avatars/avatar-8.webp', label: 'avatar 8' },
    { id: 'avatar-9', src: '/avatars/avatar-9.webp', label: 'avatar 9' },
] as const;

export type PredefinedAvatarId = (typeof PREDEFINED_AVATARS)[number]['id'];

/** Accepted file types for avatar upload */
export const ACCEPTED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ACCEPTED_AVATAR_EXTENSIONS = '.jpg,.jpeg,.png,.webp';

/** Size thresholds */
export const AVATAR_MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB input limit
export const AVATAR_COMPRESS_THRESHOLD = 300 * 1024;   // 300 KB — compress if above
export const AVATAR_MAX_DIMENSION = 1024;               // px
export const AVATAR_WEBP_QUALITY = 0.92;                // 92% quality
