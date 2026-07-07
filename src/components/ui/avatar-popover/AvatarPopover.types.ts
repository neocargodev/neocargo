export interface AvatarPopoverProps {
    open: boolean;
    onClose: () => void;
    companyName: string;
    email: string;
    onSettings: () => void;
    onSecurity: () => void;
    onLogout: () => void;
}
