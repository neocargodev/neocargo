export interface AvatarSelectorProps {
    /** Whether the modal is open */
    isOpen: boolean;
    /** Close the modal */
    onClose: () => void;
    /** Called when a predefined avatar is selected */
    onSelect: (avatarSrc: string) => void;
    /** Currently selected avatar URL (for highlight) */
    currentAvatar?: string;
}
