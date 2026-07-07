'use client';

import { Settings, LogOut, Shield } from 'lucide-react';
import { useAvatarPopoverLogic } from './AvatarPopover.logic';
import type { AvatarPopoverProps } from './AvatarPopover.types';
import './AvatarPopover.styles.css';

/**
 * AvatarPopover — appears when clicking the avatar in the sidebar bottom.
 * Shows company info + Settings + Logout. NO theme toggle (it lives in the Header).
 */
export function AvatarPopover({
    open,
    onClose,
    companyName,
    email,
    onSettings,
    onSecurity,
    onLogout,
}: AvatarPopoverProps) {
    useAvatarPopoverLogic(open, onClose);

    if (!open) return null;

    return (
        <>
            <div className="avatar-popover__backdrop" onClick={onClose} />
            <div className="avatar-popover">
                <div className="avatar-popover__info">
                    <div className="avatar-popover__company">{companyName}</div>
                    <div className="avatar-popover__email">{email}</div>
                </div>
                <div className="avatar-popover__divider" />
                <button className="avatar-popover__item" onClick={() => { onSettings(); onClose(); }}>
                    <Settings size={16} />
                    Configuración
                </button>
                <button className="avatar-popover__item" onClick={() => { onSecurity(); onClose(); }}>
                    <Shield size={16} />
                    Seguridad
                </button>
                <div className="avatar-popover__divider" />
                <button className="avatar-popover__item avatar-popover__item--danger" onClick={onLogout}>
                    <LogOut size={16} />
                    Cerrar sesión
                </button>
            </div>
        </>
    );
}
