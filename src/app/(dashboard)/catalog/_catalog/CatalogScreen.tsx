'use client';

import { useState } from 'react';
import { Pencil, Trash2, Package } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state/EmptyState';
import { Card } from '@/components/ui/card/Card';
import { Select } from '@/components/ui/select/Select';
import { AddQuoteButton } from '@/components/ui/button/AddQuoteButton/AddQuoteButton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { useCatalogScreen } from './CatalogScreen.logic';
import { CatalogFormModal } from './CatalogFormModal';
import type { CatalogItem } from '@/features/catalog/useCatalog';
import './CatalogScreen.styles.css';

export function CatalogScreen() {
    const {
        categories,
        allCategoryNames,
        categoryFilter,
        setCategoryFilter,
        addItem,
        updateItem,
        deleteItem,
    } = useCatalogScreen();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
    const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const categoryOptions = [
        { value: 'all', label: 'Todas las categorías' },
        ...allCategoryNames.map((name) => ({ value: name, label: name }))
    ];

    const handleCreateClick = () => {
        setFormMode('create');
        setSelectedItem(null);
        setIsFormOpen(true);
    };

    const handleEditClick = (item: CatalogItem) => {
        setFormMode('edit');
        setSelectedItem(item);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
    };

    const handleDeleteConfirm = async () => {
        if (!deleteId) return;
        await deleteItem(deleteId);
        setDeleteId(null);
    };

    const handleFormSubmit = async (data: Omit<CatalogItem, 'id'>) => {
        if (formMode === 'create') {
            await addItem(data);
        } else if (formMode === 'edit' && selectedItem) {
            await updateItem(selectedItem.id, data);
        }
        setIsFormOpen(false);
    };

    return (
        <div className="catalog-list-wrapper">
            <div className="catalog-topbar px-2">
                <div className="catalog-topbar-left">
                    <Select
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={categoryOptions}
                        variant="pill"
                        width={200}
                    />
                    <AddQuoteButton
                        label="Nuevo item"
                        onClick={handleCreateClick}
                        variant="secondary"
                        className="catalog-add-btn"
                    />
                </div>
            </div>

            {/* Mobile Filter */}
            <div className="catalog-topbar-mobile px-2 pb-4 flex flex-row items-center gap-3">
                <div className="flex-grow">
                     <Select
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={categoryOptions}
                        variant="pill"
                        className="w-full"
                    />
                </div>
                <AddQuoteButton
                    label="Nuevo item"
                    onClick={handleCreateClick}
                    variant="secondary"
                    className="catalog-add-btn"
                />
            </div>

            <Card className="catalog-list-container">

                {categories.length === 0 ? (
                    <EmptyState
                        icon={Package}
                        title="Sin items"
                        description="Agrega items al catálogo para usarlos en tus cotizaciones."
                        actionLabel="Agregar item"
                        onAction={handleCreateClick}
                    />
                ) : (
                    categories.map((cat) => (
                        <div key={cat.name} className="catalog-category">
                            <div className="catalog-category__header">
                                <span className="catalog-category__name">{cat.name}</span>
                            </div>
                            {cat.items.map((item) => (
                                <div key={item.id} className="catalog-item">
                                    <span className="catalog-item__name">{item.name}</span>
                                    <div className="catalog-item__right">
                                        <span className="catalog-item__price">
                                            {formatCurrency(item.price, item.currency)}
                                        </span>
                                        <button
                                            className="catalog-item__edit"
                                            aria-label="Editar"
                                            title="Editar"
                                            onClick={() => handleEditClick(item)}
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            className="catalog-item__edit catalog-item__edit--danger"
                                            aria-label="Eliminar"
                                            title="Eliminar"
                                            onClick={() => handleDeleteClick(item.id)}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))
                )}
            </Card>

            <CatalogFormModal
                open={isFormOpen}
                mode={formMode}
                initialItem={selectedItem}
                existingCategories={allCategoryNames}
                onClose={() => setIsFormOpen(false)}
                onSubmit={handleFormSubmit}
            />

            <ConfirmDialog
                open={!!deleteId}
                title="Eliminar item"
                message="¿Estás seguro de eliminar este item del inventario? Esta acción no se puede deshacer."
                confirmLabel="Eliminar"
                cancelLabel="Cancelar"
                destructive
                onConfirm={handleDeleteConfirm}
                onCancel={() => setDeleteId(null)}
            />
        </div>
    );
}
