'use client';

import { Pencil, Package } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state/EmptyState';
import { Card } from '@/components/ui/card/Card';
import { Select } from '@/components/ui/select/Select';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { useCatalogScreen } from './CatalogScreen.logic';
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

    const categoryOptions = [
        { value: 'all', label: 'Todas las categorías' },
        ...allCategoryNames.map((name) => ({ value: name, label: name }))
    ];

    const handleAddService = async () => {
        await addItem({
            category: 'General',
            name: 'Nuevo servicio',
            description: null,
            unit: 'día',
            price: 0,
            currency: 'GTQ',
        });
    };

    return (
        <div className="catalog-list-wrapper">
            <div className="catalog-topbar px-2">
                <div className="catalog-topbar-left">
                    <p className="catalog-subtitle">
                        Precios base para arrastrar a tus cotizaciones.
                    </p>
                </div>
                <div className="catalog-topbar-right">
                    <Select
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={categoryOptions}
                        variant="pill"
                        width={200}
                    />
                </div>
            </div>

            {/* Mobile Filter */}
            <div className="catalog-topbar-mobile px-2 pb-4">
                 <Select
                    value={categoryFilter}
                    onChange={setCategoryFilter}
                    options={categoryOptions}
                    variant="pill"
                    className="w-full"
                />
            </div>

            <Card className="catalog-list-container">

                {categories.length === 0 ? (
                    <EmptyState
                        icon={Package}
                        title="Sin servicios"
                        description="Agrega servicios al catálogo para usarlos en tus cotizaciones."
                        actionLabel="Agregar servicio"
                        onAction={handleAddService}
                    />
                ) : (
                    categories.map((cat) => (
                        <div key={cat.name} className="catalog-category">
                            <div className="catalog-category__header">
                                <span className="catalog-category__icon">{cat.icon}</span>
                                <span className="catalog-category__name">{cat.name}</span>
                            </div>
                            {cat.items.map((item) => (
                                <div key={item.id} className="catalog-item">
                                    <span className="catalog-item__name">{item.name}</span>
                                    <div className="catalog-item__right">
                                        <span className="catalog-item__price">
                                            {formatCurrency(item.price, item.currency)}
                                            <span className="catalog-item__unit"> / {item.unit}</span>
                                        </span>
                                        <button
                                            className="catalog-item__edit"
                                            aria-label="Editar"
                                            title="Editar"
                                            onClick={async () => {
                                                await updateItem(item.id, { name: `${item.name} (editado)` });
                                            }}
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            className="catalog-item__edit"
                                            aria-label="Eliminar"
                                            title="Eliminar"
                                            onClick={async () => {
                                                await deleteItem(item.id);
                                            }}
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))
                )}
            </Card>
        </div>
    );
}
