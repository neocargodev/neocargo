'use client';

import { ChevronDown } from 'lucide-react';
import type { ChipSelectProps } from './ChipSelect.types';
import './ChipSelect.styles.css';

export function ChipSelect({ label, className = '', ...props }: ChipSelectProps) {
    return (
        <button
            type="button"
            className={`chip-select ${className}`}
            {...props}
        >
            <span>{label}</span>
            <ChevronDown size={16} className="chip-select-icon" />
        </button>
    );
}
