import type { DeliveryItem } from '@/features/delivery-notes/delivery-notes.types';

export interface DeliveryFormState {
    date: string;
    
    // Retiro
    retiro_entrega: string;
    retiro_telefono: string;
    retiro_direccion: string;
    retiro_unidad: string;
    
    // Entrega
    entrega_entrega: string;
    entrega_telefono: string;
    entrega_direccion: string;
    
    // Items
    items: DeliveryItem[];
    
    // Signatures
    firma_entrega_nombre: string;
    firma_entrega_data: string | null;
    
    firma_recibe_nombre: string;
    firma_recibe_data: string | null;
    
    firma_piloto_nombre: string;
    firma_piloto_data: string | null;
}

export interface DeliveryFormProps {
    noteId?: string;
    mode?: 'driver' | 'admin';
}

