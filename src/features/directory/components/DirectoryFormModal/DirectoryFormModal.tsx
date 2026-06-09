'use client';

import { useState } from 'react';

import { Modal } from '@/components/ui/modal/Modal';
import { Select } from '@/components/ui/select/Select';
import { formatPhone } from '@/lib/utils';
import type { DirectorySegment } from '@/features/directory/components/DirectoryHeader/DirectoryHeader.types';

import type { DirectoryItem } from '../../useDirectory';
import './DirectoryFormModal.styles.css';

type EntityType = 'agencia' | 'marca' | 'contacto';

const ENTITY_TYPE_OPTIONS = [
    { value: 'agencia', label: 'Agencia' },
    { value: 'marca', label: 'Marca' },
    { value: 'contacto', label: 'Contacto' },
] as const;

interface DirectoryFormModalProps {
    open: boolean;
    mode: 'create' | 'edit';
    initialItem: DirectoryItem | null;
    defaultEntityType?: DirectorySegment;
    onClose: () => void;
    onSubmit: (payload: {
        type: EntityType;
        name: string;
        email?: string;
        phone?: string;
        address?: string;
    }) => Promise<void>;
}

const getEntityTypeFromSegment = (segment?: DirectorySegment): EntityType => {
    switch (segment) {
        case 'marcas':
            return 'marca';
        case 'contactos':
            return 'contacto';
        case 'agencias':
        case 'todos':
        default:
            return 'agencia';
    }
};

const createInitialFormState = (
    mode: 'create' | 'edit',
    initialItem: DirectoryItem | null,
    defaultEntityType?: DirectorySegment
) => {
    if (mode === 'edit' && initialItem) {
        return {
            type: initialItem.type,
            name: initialItem.name || '',
            email: initialItem.email || '',
            phone: initialItem.phone || '',
            address: initialItem.address || '',
        };
    }

    return {
        type: getEntityTypeFromSegment(defaultEntityType),
        name: '',
        email: '',
        phone: '',
        address: '',
    };
};

export function DirectoryFormModal({ open, mode, initialItem, defaultEntityType, onClose, onSubmit }: DirectoryFormModalProps) {
    const initialState = createInitialFormState(mode, initialItem, defaultEntityType);
    const [type, setType] = useState<EntityType>(initialState.type);
    const [name, setName] = useState(initialState.name);
    const [email, setEmail] = useState(initialState.email);
    const [phone, setPhone] = useState(formatPhone(initialState.phone));
    const [address, setAddress] = useState(initialState.address);
    const [saving, setSaving] = useState(false);
    const [prevOpen, setPrevOpen] = useState(open);

    // Adjust state during rendering (React docs recommended pattern)
    if (open && !prevOpen) {
        const nextState = createInitialFormState(mode, initialItem, defaultEntityType);
        setType(nextState.type);
        setName(nextState.name);
        setEmail(nextState.email);
        setPhone(formatPhone(nextState.phone));
        setAddress(nextState.address);
        setSaving(false);
    }
    if (open !== prevOpen) {
        setPrevOpen(open);
    }

    const requiresContactFields = type === 'agencia' || type === 'contacto';
    const requiresAddress = type === 'agencia';

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!name.trim()) return;
        setSaving(true);
        await onSubmit({
            type,
            name: name.trim(),
            email: email.trim() || undefined,
            phone: phone.trim() || undefined,
            address: address.trim() || undefined,
        });
        setSaving(false);
    };

    return (
        <Modal
            isOpen={open}
            onClose={onClose}
            title={mode === 'create' ? 'Nueva Entidad' : 'Editar Entidad'}
            maxWidth="840px"
            formId="directory-form"
            primaryActionType="submit"
            primaryActionLabel="Guardar"
            isPrimaryDisabled={!name.trim()}
            isPrimaryLoading={saving}
        >
            <form id="directory-form" onSubmit={handleSubmit} className="directory-form-modal__form">
                <div className="directory-form-modal__grid">
                    <div className="directory-form-modal__field directory-form-modal__field--full">
                        <label className="directory-form-modal__label">Tipo</label>
                        <Select
                            value={type}
                            onChange={(value) => setType(value as EntityType)}
                            options={[...ENTITY_TYPE_OPTIONS]}
                            placeholder="Seleccionar tipo..."
                            variant="field"
                        />
                    </div>

                    <div className="directory-form-modal__field directory-form-modal__field--full">
                        <label className="directory-form-modal__label" htmlFor="directory-name">Nombre</label>
                        <input
                            id="directory-name"
                            type="text"
                            className="directory-form-modal__input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    {requiresContactFields && (
                        <>
                            <div className="directory-form-modal__field">
                                <label className="directory-form-modal__label" htmlFor="directory-email">Email</label>
                                <input
                                    id="directory-email"
                                    type="email"
                                    className="directory-form-modal__input"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div className="directory-form-modal__field">
                                <label className="directory-form-modal__label" htmlFor="directory-phone">Teléfono</label>
                                <input
                                    id="directory-phone"
                                    type="text"
                                    className="directory-form-modal__input"
                                    value={phone}
                                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                                />
                            </div>
                        </>
                    )}

                    {requiresAddress && (
                        <div className="directory-form-modal__field directory-form-modal__field--full">
                            <label className="directory-form-modal__label" htmlFor="directory-address">Dirección</label>
                            <input
                                id="directory-address"
                                type="text"
                                className="directory-form-modal__input"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </div>
                    )}
                </div>
            </form>
        </Modal>
    );
}