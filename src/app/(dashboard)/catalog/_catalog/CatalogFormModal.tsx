'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/modal/Modal';
import { Select } from '@/components/ui/select/Select';
import { SearchableSelect } from '@/components/ui/select/SearchableSelect/SearchableSelect';
import type { CatalogFormModalProps } from './CatalogFormModal.types';
import './CatalogFormModal.styles.css';

export function CatalogFormModal({
    open,
    mode,
    initialItem,
    existingCategories,
    onClose,
    onSubmit,
}: CatalogFormModalProps) {
    const [category, setCategory] = useState('');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [unit, setUnit] = useState('día');
    const [price, setPrice] = useState<number | string>(0);
    const [currency, setCurrency] = useState<'GTQ' | 'USD'>('GTQ');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setCategory(initialItem?.category || '');
            setName(initialItem?.name || '');
            setDescription(initialItem?.description || '');
            setUnit(initialItem?.unit || 'día');
            setPrice(initialItem?.price ?? 0);
            setCurrency(initialItem?.currency || 'GTQ');
        }
    }, [open, initialItem]);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!name.trim() || !category.trim() || !unit.trim()) return;

        setSaving(true);
        try {
            await onSubmit({
                category: category.trim(),
                name: name.trim(),
                description: description.trim() || null,
                unit: unit.trim(),
                price: Number(price) || 0,
                currency,
            });
            onClose();
        } catch {
            // error handled by useCatalog
        } finally {
            setSaving(false);
        }
    };

    const isFormValid = name.trim() && category.trim() && Number(price) >= 0;

    return (
        <Modal
            isOpen={open}
            onClose={onClose}
            title={mode === 'create' ? 'Nuevo item' : 'Editar item'}
            maxWidth="640px"
            formId="catalog-item-form"
            primaryActionType="submit"
            primaryActionLabel="Guardar"
            isPrimaryDisabled={!isFormValid}
            isPrimaryLoading={saving}
        >
            <form id="catalog-item-form" onSubmit={handleSubmit} className="catalog-form-modal__form">
                <div className="catalog-form-modal__grid">
                    
                    <div className="catalog-form-modal__field catalog-form-modal__field--full">
                        <label className="catalog-form-modal__label" htmlFor="catalog-name">Nombre</label>
                        <input
                            id="catalog-name"
                            type="text"
                            className="catalog-form-modal__input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Nombre del item (ej. Flete local)"
                            required
                        />
                    </div>

                    <div className="catalog-form-modal__field catalog-form-modal__field--full">
                        <label className="catalog-form-modal__label">Categoría</label>
                        <SearchableSelect
                            value={category}
                            onChange={(val) => setCategory(val)}
                            options={existingCategories.map((catName) => ({
                                value: catName,
                                label: catName,
                            }))}
                            placeholder="Seleccionar o crear categoría..."
                            creatable={true}
                            onCreateNew={async (newCatName) => {
                                setCategory(newCatName);
                            }}
                        />
                    </div>

                    <div className="catalog-form-modal__field">
                        <label className="catalog-form-modal__label" htmlFor="catalog-price">Precio</label>
                        <input
                            id="catalog-price"
                            type="number"
                            step="0.01"
                            min="0"
                            className="catalog-form-modal__input"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            required
                        />
                    </div>

                    <div className="catalog-form-modal__field">
                        <label className="catalog-form-modal__label">Moneda</label>
                        <Select
                            value={currency}
                            onChange={(value) => setCurrency(value as 'GTQ' | 'USD')}
                            options={[
                                { value: 'GTQ', label: 'Quetzales (GTQ)' },
                                { value: 'USD', label: 'Dólares (USD)' }
                            ]}
                            variant="field"
                        />
                    </div>

                </div>
            </form>
        </Modal>
    );
}
