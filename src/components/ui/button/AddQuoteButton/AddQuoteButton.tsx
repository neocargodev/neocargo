'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AddQuoteButtonProps } from './AddQuoteButton.types';
import { useAddQuoteButton } from './AddQuoteButton.logic';
import './AddQuoteButton.styles.css';

export function AddQuoteButton({ onClick, label = 'Nueva cotización', className, variant = 'primary' }: AddQuoteButtonProps) {
    const { } = useAddQuoteButton();

    return (
        <button
            type="button"
            className={cn(
                'add-quote-button',
                `add-quote-button--${variant}`,
                className
            )}
            onClick={onClick}
            title={label}
        >
            <Plus size={20} className="add-quote-icon" />
            <span className="add-quote-text">{label}</span>
        </button>
    );
}
