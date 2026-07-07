/**
 * Validation utilities for form data before database writes.
 *
 * Note: Server-side brand/agency/contact validation relies on
 * Supabase foreign key constraints + RLS policies. These client-side
 * checks are for UX feedback only.
 */

export interface ValidationError {
    field: string;
    message: string;
}

export function validateQuoteForm(form: {
    projectName: string;
    sections: Array<{ items: Array<{ name: string; price: number; qty: number }>; mode: string; globalPrice: number }>;
    exchangeRate: number;
    accessCode?: string;
    allowClientApproval?: boolean;
    status?: string;
}): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!form.projectName.trim()) {
        errors.push({ field: 'projectName', message: 'El nombre del proyecto es requerido' });
    }

    if (form.exchangeRate <= 0) {
        errors.push({ field: 'exchangeRate', message: 'El tipo de cambio debe ser mayor a 0' });
    }

    if (form.allowClientApproval && !form.accessCode?.trim()) {
        errors.push({ field: 'accessCode', message: 'El código de acceso es obligatorio si la aprobación del cliente está activada' });
    }

    // Only enforce item names for non-draft statuses (sent, opened, etc.)
    if (form.status !== 'draft') {
        form.sections.forEach((section, sIndex) => {
            if (section.mode === 'detailed') {
                section.items.forEach((item, iIndex) => {
                    if (!item.name.trim()) {
                        errors.push({
                            field: `sections[${sIndex}].items[${iIndex}].name`,
                            message: `El item ${iIndex + 1} de la sección ${sIndex + 1} necesita un nombre`
                        });
                    }
                });
            }
        });
    }

    return errors;
}

export function validateCatalogItem(item: { name: string; price: number; category: string }): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!item.name.trim()) errors.push({ field: 'name', message: 'El nombre es requerido' });
    if (item.price < 0) errors.push({ field: 'price', message: 'El precio no puede ser negativo' });
    if (!item.category.trim()) errors.push({ field: 'category', message: 'La categoría es requerida' });

    return errors;
}

export function validateDirectoryEntity(entity: { name: string; email?: string }): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!entity.name.trim()) errors.push({ field: 'name', message: 'El nombre es requerido' });

    if (entity.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entity.email)) {
        errors.push({ field: 'email', message: 'El email no es válido' });
    }

    return errors;
}

export function validateSettings(settings: {
    company: { name: string };
    taxes: Array<{ name: string; rate: number }>;
}): ValidationError[] {
    const errors: ValidationError[] = [];

    settings.taxes.forEach((tax, i) => {
        if (!tax.name.trim()) errors.push({ field: `taxes[${i}].name`, message: 'El nombre del impuesto es requerido' });
        if (tax.rate < 0 || tax.rate > 100) errors.push({ field: `taxes[${i}].rate`, message: 'La tasa debe estar entre 0 y 100' });
    });

    return errors;
}
