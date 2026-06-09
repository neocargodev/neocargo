import { ChangeEvent } from 'react';

export type SearchResultCategory = 'quote' | 'brand' | 'agency' | 'contact' | 'catalog';

export interface SearchResult {
    id: string;
    category: SearchResultCategory;
    title: string;
    subtitle: string;
    href: string;
}

export interface SearchResultGroup {
    category: SearchResultCategory;
    label: string;
    results: SearchResult[];
}

export interface HeaderSearchBarProps {
    /** Controlled value — when provided, disables universal autocomplete */
    value?: string;
    /** Controlled onChange — when provided, disables universal autocomplete */
    onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    className?: string;
}
