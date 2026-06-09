'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, FileText, Tag, Building2, User, Package, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { HeaderSearchBarProps, SearchResultCategory } from './HeaderSearchBar.types';
import { useHeaderSearchBar } from './HeaderSearchBar.logic';
import './HeaderSearchBar.styles.css';

const CATEGORY_ICONS: Record<SearchResultCategory, React.ElementType> = {
    quote: FileText,
    brand: Tag,
    agency: Building2,
    contact: User,
    catalog: Package,
};

/** Shared results renderer */
function SearchResults({ isSearching, totalResults, query, results, handleSelectResult }: {
    isSearching: boolean;
    totalResults: number;
    query: string;
    results: ReturnType<typeof useHeaderSearchBar>['results'];
    handleSelectResult: ReturnType<typeof useHeaderSearchBar>['handleSelectResult'];
}) {
    return (
        <>
            {isSearching && totalResults === 0 ? (
                <div className="header-search-dropdown__status">
                    Buscando...
                </div>
            ) : totalResults === 0 && query.trim().length >= 2 ? (
                <div className="header-search-dropdown__status">
                    Sin resultados para &ldquo;{query}&rdquo;
                </div>
            ) : (
                results.map((group) => {
                    const GroupIcon = CATEGORY_ICONS[group.category];
                    return (
                        <div key={group.category} className="header-search-group">
                            <div className="header-search-group__label">
                                <GroupIcon size={14} />
                                <span>{group.label}</span>
                            </div>
                            {group.results.map((result) => (
                                <button
                                    key={result.id}
                                    type="button"
                                    className="header-search-result"
                                    role="option"
                                    aria-selected={false}
                                    onClick={() => handleSelectResult(result)}
                                >
                                    <div className="header-search-result__text">
                                        <span className="header-search-result__title">{result.title}</span>
                                        <span className="header-search-result__subtitle">{result.subtitle}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    );
                })
            )}

            {totalResults > 0 && (
                <div className="header-search-dropdown__footer">
                    {totalResults} resultado{totalResults !== 1 ? 's' : ''}
                </div>
            )}
        </>
    );
}

export function HeaderSearchBar({ value, onChange, placeholder = 'Buscar cotizaciones, marcas, contactos...', className }: HeaderSearchBarProps) {
    // Controlled mode: simple input without autocomplete
    const isControlled = value !== undefined && onChange !== undefined;

    const searchHook = useHeaderSearchBar();
    const {
        query,
        handleQueryChange,
        isFocused,
        setIsFocused,
        showDropdown,
        isSearching,
        results,
        totalResults,
        handleSelectResult,
        containerRef,
        inputRef,
    } = searchHook;
    const listboxId = 'header-search-listbox';

    // ── Mobile fullscreen modal state ──
    const [mobileOpen, setMobileOpen] = useState(false);
    const mobileInputRef = useRef<HTMLInputElement>(null);

    // Focus mobile input when modal opens
    useEffect(() => {
        if (mobileOpen) {
            // Small delay to let the modal render
            const timer = setTimeout(() => mobileInputRef.current?.focus(), 60);
            // Prevent body scroll
            document.body.style.overflow = 'hidden';
            return () => {
                clearTimeout(timer);
                document.body.style.overflow = '';
            };
        } else {
            document.body.style.overflow = '';
        }
    }, [mobileOpen]);

    // Close mobile modal on Escape
    useEffect(() => {
        if (!mobileOpen) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [mobileOpen]);

    const closeMobile = useCallback(() => {
        setMobileOpen(false);
        handleQueryChange('');
    }, [handleQueryChange]);

    const handleMobileSelect = useCallback((result: Parameters<typeof handleSelectResult>[0]) => {
        setMobileOpen(false);
        handleSelectResult(result);
    }, [handleSelectResult]);

    // ── Controlled mode (local filter) ──
    if (isControlled) {
        return (
            <div className={cn('header-search-wrapper', className)}>
                <div className="header-search-container">
                    <Search size={20} className="header-search-icon" />
                    <input
                        className="header-search-input"
                        type="text"
                        value={value}
                        onChange={onChange}
                        placeholder={placeholder}
                        aria-label={placeholder}
                    />
                </div>
            </div>
        );
    }

    // ── Universal autocomplete mode ──
    return (
        <>
            {/* Desktop: inline search bar */}
            <div ref={containerRef} className={cn('header-search-wrapper', 'header-search--desktop', className)}>
                <div className={cn('header-search-container', isFocused && 'header-search--focused')}>
                    <Search size={20} className="header-search-icon" />
                    <input
                        ref={inputRef}
                        className="header-search-input"
                        type="text"
                        value={query}
                        onChange={(e) => handleQueryChange(e.target.value)}
                        placeholder={placeholder}
                        onFocus={() => setIsFocused(true)}
                        aria-label="Búsqueda universal"
                        aria-expanded={showDropdown}
                        aria-haspopup="listbox"
                        aria-controls={showDropdown ? listboxId : undefined}
                        role="combobox"
                        autoComplete="off"
                    />
                    {isSearching && (
                        <Loader2 size={16} className="header-search-spinner" />
                    )}
                </div>

                {showDropdown && (
                    <div className="header-search-dropdown" role="listbox" id={listboxId}>
                        <SearchResults
                            isSearching={isSearching}
                            totalResults={totalResults}
                            query={query}
                            results={results}
                            handleSelectResult={handleSelectResult}
                        />
                    </div>
                )}
            </div>

            {/* Mobile: icon button that opens fullscreen modal */}
            <button
                type="button"
                className="header-search-mobile-trigger"
                onClick={() => setMobileOpen(true)}
                aria-label="Buscar"
            >
                <Search size={20} />
            </button>

            {/* Mobile fullscreen search modal */}
            {mobileOpen && (
                <div className="header-search-mobile-overlay">
                    <div className="header-search-mobile-header">
                        <div className="header-search-mobile-input-row">
                            <Search size={20} className="header-search-icon" />
                            <input
                                ref={mobileInputRef}
                                className="header-search-mobile-input"
                                type="text"
                                value={query}
                                onChange={(e) => handleQueryChange(e.target.value)}
                                placeholder="Buscar..."
                                autoComplete="off"
                                aria-label="Búsqueda"
                            />
                            {isSearching && (
                                <Loader2 size={16} className="header-search-spinner" />
                            )}
                            <button
                                type="button"
                                className="header-search-mobile-close"
                                onClick={closeMobile}
                                aria-label="Cerrar búsqueda"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>
                    <div className="header-search-mobile-results">
                        {query.trim().length > 0 ? (
                            <SearchResults
                                isSearching={isSearching}
                                totalResults={totalResults}
                                query={query}
                                results={results}
                                handleSelectResult={handleMobileSelect}
                            />
                        ) : (
                            <div className="header-search-dropdown__status">
                                Escribe para buscar cotizaciones, marcas, contactos...
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
