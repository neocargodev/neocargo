import React from 'react';
import { FileText, AlertCircle } from 'lucide-react';
import { SearchBar } from '@/components/ui/input/SearchBar/SearchBar';
import { Select } from '@/components/ui/select/Select';
import { SegmentedControl } from '@/components/ui/select/SegmentedControl/SegmentedControl';
import { DirectoryItem } from '../../useDirectory';
import { DirectorySegment } from '../DirectoryHeader/DirectoryHeader.types';
import { EntityCard } from '../EntityCard/EntityCard';
import { AddQuoteButton } from '@/components/ui/button/AddQuoteButton/AddQuoteButton';
import { EmptyState } from '@/components/ui/empty-state/EmptyState';
import { Card } from '@/components/ui/card/Card';
import './DirectoryList.styles.css';


interface DirectoryListProps {
    items: DirectoryItem[];
    isLoading: boolean;
    error: string | null;
    activeSegment: DirectorySegment;
    onSegmentChange: (segment: DirectorySegment) => void;
    search: string;
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onAdd: () => void;
    onEdit: (item: DirectoryItem) => void;
    onDelete: (item: DirectoryItem) => void;
}

export function DirectoryList({
    items,
    isLoading,
    error,
    activeSegment,
    onSegmentChange,
    search,
    onSearchChange,
    onAdd,
    onEdit,
    onDelete
}: DirectoryListProps) {

    const segmentOptions: { label: string; value: DirectorySegment }[] = [
        { label: 'Todos', value: 'todos' },
        { label: 'Agencias', value: 'agencias' },
        { label: 'Marcas', value: 'marcas' },
        { label: 'Contactos', value: 'contactos' }
    ];

    return (
        <div className="directory-list-content">
            {/* ── Filter Area (Search + Segmented Control) ── */}
            <div className="directory-list-filters">
                <div className="directory-filters-left">
                    <SearchBar
                        value={search}
                        onChange={onSearchChange}
                        placeholder="Buscar cliente, industria..."
                        variant="secondary"
                        width={280}
                    />
                </div>

                {/* Mobile Filter */}
                <div className="directory-topbar-mobile flex flex-col gap-3 w-full">
                    <SearchBar
                        value={search}
                        onChange={onSearchChange}
                        placeholder="Buscar en el directorio..."
                        variant="secondary"
                    />
                    <div className="flex gap-2">
                        <Select
                            value={activeSegment}
                            onChange={(val) => onSegmentChange(val as DirectorySegment)}
                            options={segmentOptions}
                            variant="pill"
                            className="flex-1"
                        />
                        <AddQuoteButton
                            onClick={onAdd}
                            label="Agregar"
                            variant="secondary"
                            className="flex-none"
                        />
                    </div>
                </div>

                <div className="directory-filters-right">
                    <SegmentedControl<DirectorySegment>
                        options={segmentOptions}
                        value={activeSegment}
                        onChange={onSegmentChange}
                    />
                    <AddQuoteButton
                        onClick={onAdd}
                        label="Agregar"
                        variant="secondary"
                        className="directory-add-btn"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="directory-skeleton-grid">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="directory-skeleton-card animate-pulse" />
                    ))}
                </div>
            ) : error ? (
                <Card className="directory-empty-card">
                    <EmptyState
                        icon={AlertCircle}
                        title="Error al cargar el directorio"
                        description={error}
                        className="directory-empty-state-override"
                    />
                </Card>
            ) : items.length === 0 ? (
                <Card className="directory-empty-card">
                    <EmptyState
                        icon={FileText}
                        title={search || activeSegment !== 'todos' ? "No se encontraron resultados" : "No hay registros en el directorio"}
                        description={search || activeSegment !== 'todos' ? "Intenta ajustar tus filtros o búsqueda." : "Comienza agregando tu primer cliente, marca o contacto."}
                        actionLabel={search || activeSegment !== 'todos' ? undefined : "Agregar registro"}
                        onAction={search || activeSegment !== 'todos' ? undefined : onAdd}
                        className="directory-empty-state-override"
                    />
                </Card>
            ) : (
                <div className="directory-grid">
                    {items.map((item) => (
                        <EntityCard
                            key={item.id}
                            item={item}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
