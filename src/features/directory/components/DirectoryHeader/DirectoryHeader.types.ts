import { ChangeEvent } from 'react';

export type DirectorySegment = 'todos' | 'agencias' | 'marcas' | 'contactos';

export interface DirectoryHeaderProps {
    search: string;
    onSearchChange: (e: ChangeEvent<HTMLInputElement>) => void;
    activeSegment: DirectorySegment;
    onSegmentChange: (segment: DirectorySegment) => void;
}
