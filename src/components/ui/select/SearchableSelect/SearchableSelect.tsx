'use client';

import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { SearchableSelectProps } from './SearchableSelect.types';
import { useSearchableSelectLogic } from './SearchableSelect.logic';
import { menuVariants, chevronVariants } from '../Select.animations';
import './SearchableSelect.styles.css';

export function SearchableSelect({
    value,
    onChange,
    options,
    placeholder = 'Seleccionar...',
    className = '',
    isLoading = false,
    specialOption,
    disabled = false,
    required = false,
    creatable = false,
    onCreateNew,
    allowFreeText = false
}: SearchableSelectProps) {
    const {
        isOpen,
        setIsOpen,
        searchQuery,
        setSearchQuery,
        containerRef
    } = useSearchableSelectLogic();

    const selectedOption = options.find(opt => opt.value === value) || (specialOption?.value === value ? specialOption : undefined);

    const filteredOptions = options.filter(opt =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const showSpecial = specialOption ? (!searchQuery || specialOption.label.toLowerCase().includes(searchQuery.toLowerCase())) : false;
    const isSpecialSelected = specialOption && value === specialOption.value;

    const handleSelect = (val: string, label: string) => {
        onChange(val, label);
        setSearchQuery('');
        setIsOpen(false);
    };

    // Show "Crear" option when creatable, user typed something, and no exact match
    const trimmedQuery = searchQuery.trim();
    const hasExactMatch = options.some(opt => opt.label.toLowerCase() === trimmedQuery.toLowerCase());
    const showCreateOption = creatable && trimmedQuery.length > 0 && !hasExactMatch;

    const handleCreate = async () => {
        if (!onCreateNew) return;
        const name = trimmedQuery;
        setSearchQuery('');
        setIsOpen(false);
        await onCreateNew(name);
    };

    return (
        <div className={`searchable-select flex flex-col gap-2 relative transition-all duration-300 ${isSpecialSelected ? 'opacity-40 grayscale' : ''} ${disabled ? 'opacity-50 pointer-events-none' : ''} ${className}`} ref={containerRef}>
            <div className="relative w-full">
                <input
                    type="text"
                    className="searchable-select__input"
                    placeholder={selectedOption ? selectedOption.label : placeholder}
                    value={
                        allowFreeText
                            ? (isOpen && searchQuery !== '' ? searchQuery : (selectedOption ? selectedOption.label : value || ''))
                            : (isOpen ? searchQuery : (selectedOption ? selectedOption.label : value || ''))
                    }
                    onChange={(e) => {
                        const nextVal = e.target.value;
                        setSearchQuery(nextVal);
                        setIsOpen(true);
                        if (allowFreeText) {
                            onChange(nextVal, nextVal);
                        } else {
                            if (value) {
                                onChange('', ''); // clear selected value on typing
                            }
                        }
                    }}
                    onFocus={() => {
                        if (!disabled && !isLoading) {
                            setIsOpen(true);
                        }
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            setIsOpen(false);
                        }
                    }}
                    disabled={isLoading || disabled}
                    required={required}
                />

                <button
                    type="button"
                    disabled={isLoading || disabled}
                    onMouseDown={(e) => {
                        e.preventDefault();
                        if (disabled || isLoading) return;
                        setIsOpen(!isOpen);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-label-tertiary border-none bg-transparent outline-none flex items-center justify-center p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                    <motion.span
                        variants={chevronVariants}
                        animate={isOpen ? 'open' : 'closed'}
                        transition={{ duration: 0.2 }}
                        className="flex items-center justify-center"
                    >
                        <ChevronDown size={20} color="var(--label-tertiary)" />
                    </motion.span>
                </button>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="searchable-select__menu"
                        initial="closed"
                        animate="open"
                        exit="closed"
                        variants={menuVariants}
                    >
                        <div className="searchable-select__options" data-lenis-prevent="true">
                            {showSpecial && specialOption && (
                                <div
                                    className="searchable-select__option searchable-select__option--special"
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleSelect(specialOption.value, specialOption.label);
                                    }}
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-label-tertiary"></div>
                                        {specialOption.label}
                                    </div>
                                </div>
                            )}
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((option, index) => (
                                    <div
                                        key={option.value}
                                        className={`searchable-select__option ${index !== filteredOptions.length - 1 ? 'border-b border-separator/30' : ''} ${showSpecial ? 'border-t border-separator/30 mt-1 pt-2' : ''}`}
                                        onMouseDown={(e) => {
                                            // use onMouseDown instead of onClick to fire before onBlur of input!
                                            e.preventDefault();
                                            handleSelect(option.value, option.label);
                                        }}
                                    >
                                        <div className="flex items-center gap-2">
                                            {option.value === value && <div className="w-1.5 h-1.5 rounded-full bg-label-secondary"></div>}
                                            {option.label}
                                        </div>
                                    </div>
                                ))
                            ) : !showCreateOption ? (
                                <div className="searchable-select__empty">
                                    {allowFreeText ? 'Se guardará el texto escrito' : 'No se encontraron resultados'}
                                </div>
                            ) : null}
                            {showCreateOption && (
                                <div
                                    className="searchable-select__option searchable-select__option--create"
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleCreate();
                                    }}
                                >
                                    <div className="flex items-center gap-2">
                                        <span style={{ fontSize: '1.1em' }}>+</span>
                                        Crear &ldquo;{trimmedQuery}&rdquo;
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
