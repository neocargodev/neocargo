import React from 'react';
import './EntityBadge.styles.css';

interface EntityBadgeProps {
    type: string;
    label: string;
    className?: string;
}

export function EntityBadge({ type, label, className = '' }: EntityBadgeProps) {
    // Robust capitalization: capitalize first letter, keep/force rest lowercase
    const capitalizedLabel = label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();

    // Standardize type for class name
    const normalizedType = type === 'brand' || type === 'marca' ? 'marca' :
        type === 'agency' || type === 'agencia' ? 'agencia' :
            'contacto';

    return (
        <span className={`entity-badge type-${normalizedType} ${className}`}>
            {capitalizedLabel}
        </span>
    );
}
