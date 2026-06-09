'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Modal } from '@/components/ui/modal/Modal';
import { PREDEFINED_AVATARS } from '@/lib/constants/avatars';
import type { AvatarSelectorProps } from './AvatarSelector.types';
import './AvatarSelector.styles.css';

/**
 * Modal with a 3×3 grid of predefined avatars for contacts/persons.
 * Keyboard navigable — each avatar is a focusable button.
 */
export function AvatarSelector({
    isOpen,
    onClose,
    onSelect,
    currentAvatar,
}: AvatarSelectorProps) {
    const [tempAvatar, setTempAvatar] = useState(currentAvatar);
    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

    // Adjust state during rendering (React docs recommended pattern)
    if (isOpen && !prevIsOpen) {
        setTempAvatar(currentAvatar);
    }
    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
    }

    const handleSelect = (e: React.MouseEvent, src: string) => {
        // Stop propagation to prevent React Portal event bubbling
        e.stopPropagation();
        e.preventDefault();
        setTempAvatar(src);
    };

    const handleConfirm = () => {
        if (tempAvatar) {
            onSelect(tempAvatar);
        }
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Seleccionar avatar"
            maxWidth="360px"
            primaryActionLabel="Guardar"
            secondaryActionLabel="Cancelar"
            onPrimaryAction={handleConfirm}
        >
            <div
                className="avatar-selector__grid"
                role="radiogroup"
                aria-label="avatares predefinidos"
                onClick={(e) => e.stopPropagation()}
            >
                {PREDEFINED_AVATARS.map((avatar) => (
                    <button
                        key={avatar.id}
                        type="button"
                        role="radio"
                        aria-checked={tempAvatar === avatar.src}
                        aria-label={avatar.label}
                        className={`avatar-selector__item ${tempAvatar === avatar.src ? 'is-selected' : ''}`}
                        onClick={(e) => handleSelect(e, avatar.src)}
                    >
                        <Image
                            src={avatar.src}
                            alt={avatar.label}
                            width={120}
                            height={120}
                            className="avatar-selector__image"
                        />
                    </button>
                ))}
            </div>
        </Modal>
    );
}
