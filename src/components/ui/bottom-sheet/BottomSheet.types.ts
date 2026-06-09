import { ReactNode } from 'react';

export interface BottomSheetProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    /** Height of the sheet. Default: 'auto' */
    height?: string;
}
