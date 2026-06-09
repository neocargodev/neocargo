'use client';

import React from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { SearchBarProps } from './SearchBar.types';
import './SearchBar.styles.css';

export function SearchBar({
    value,
    onChange,
    placeholder = 'Buscar...',
    className,
    variant = 'primary',
    icon,
    width
}: SearchBarProps) {
    const style = width ? { width: typeof width === 'number' ? `${width}px` : width } : {};

    return (
        <div className={cn('search-bar-wrapper', className)} style={style}>
            <div
                className="search-bar-container"
                data-variant={variant}
            >
                <div className="search-bar-icon">
                    {icon || <Search size={variant === 'primary' ? 18 : 14} />}
                </div>
                <input
                    type="text"
                    className="search-bar-input"
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                />
            </div>
        </div>
    );
}
