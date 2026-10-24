// Types for Delivery Notes (Notas de Envío)

export interface DeliveryItem {
    cantidad: string;
    descripcion: string;
}

export interface DeliveryNote {
    id: string;
    user_id: string;
    delivery_number: string;
    date: string;
    status: 'draft' | 'completed';
    
    // Retiro
    retiro_entrega: string | null;
    retiro_telefono: string | null;
    retiro_direccion: string | null;
    retiro_unidad: string | null;
    
    // Entrega
    entrega_entrega: string | null;
    entrega_telefono: string | null;
    entrega_direccion: string | null;
    
    // Items
    items: DeliveryItem[];
    
    // Signatures
    firma_entrega_nombre?: string | null;
    firma_entrega_data?: string | null;
    
    firma_recibe_nombre?: string | null;
    firma_recibe_data?: string | null;
    
    firma_piloto_nombre?: string | null;
    firma_piloto_data?: string | null;
    
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface CreateDeliveryNoteInput {
    date: string;
    status?: 'draft' | 'completed';
    retiro_entrega?: string | null;
    retiro_telefono?: string | null;
    retiro_direccion?: string | null;
    retiro_unidad?: string | null;
    
    entrega_entrega?: string | null;
    entrega_telefono?: string | null;
    entrega_direccion?: string | null;
    
    items?: DeliveryItem[];
    
    firma_entrega_nombre?: string | null;
    firma_entrega_data?: string | null;
    
    firma_recibe_nombre?: string | null;
    firma_recibe_data?: string | null;
    
    firma_piloto_nombre?: string | null;
    firma_piloto_data?: string | null;
}
