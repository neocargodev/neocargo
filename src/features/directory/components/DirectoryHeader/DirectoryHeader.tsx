'use client';

import { HeaderSearchBar } from '@/components/ui/input/HeaderSearchBar/HeaderSearchBar';
import { SegmentedControl } from '@/components/ui/select/SegmentedControl/SegmentedControl';
import { DirectoryHeaderProps, DirectorySegment } from './DirectoryHeader.types';
import './DirectoryHeader.styles.css';

export function DirectoryHeader({
    search,
    onSearchChange,
    activeSegment,
    onSegmentChange
}: DirectoryHeaderProps) {
    const segmentOptions: { label: string; value: DirectorySegment }[] = [
        { label: 'Todos', value: 'todos' },
        { label: 'Agencias', value: 'agencias' },
        { label: 'Marcas', value: 'marcas' },
        { label: 'Contactos', value: 'contactos' }
    ];

    return (
        <header className="directory-header">
            <div className="directory-controls">
                <div className="search-wrapper">
                    <HeaderSearchBar
                        value={search}
                        onChange={onSearchChange}
                        placeholder="Buscar en el directorio..."
                        className="w-full"
                    />
                </div>

                <div className="segments-wrapper">
                    <SegmentedControl<DirectorySegment>
                        options={segmentOptions}
                        value={activeSegment}
                        onChange={onSegmentChange}
                        className="directory-segments"
                    />
                </div>
            </div>
        </header>
    );
}
