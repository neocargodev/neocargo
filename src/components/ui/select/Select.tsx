'use client';

import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { SelectProps } from './Select.types';
import { useSelectLogic } from './Select.logic';
import { menuVariants, chevronVariants } from './Select.animations';
import './Select.styles.css';

export function Select({
    value,
    onChange,
    options,
    placeholder = 'Seleccionar...',
    className = '',
    variant = 'default',
    width,
    disabled = false
}: SelectProps) {
    const { isOpen, toggleOpen, close, containerRef, activeIndex, setActiveIndex } = useSelectLogic();

    const style = width ? { width: typeof width === 'number' ? `${width}px` : width } : {};

    const selectedLabel = options.find((opt) => opt.value === value)?.label || placeholder;

    const handleSelect = (val: string) => {
        onChange(val);
        close();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        switch (e.key) {
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (isOpen && activeIndex >= 0) {
                    handleSelect(options[activeIndex].value);
                } else {
                    toggleOpen();
                }
                break;
            case 'ArrowDown':
                e.preventDefault();
                if (!isOpen) {
                    toggleOpen();
                } else {
                    setActiveIndex(Math.min(activeIndex + 1, options.length - 1));
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                if (isOpen) {
                    setActiveIndex(Math.max(activeIndex - 1, 0));
                }
                break;
            case 'Escape':
                e.preventDefault();
                close();
                break;
            case 'Tab':
                close();
                break;
        }
    };

    return (
        <div
            className={`select-container ${className}`}
            ref={containerRef}
            onKeyDown={handleKeyDown}
            data-variant={variant}
            style={style}
        >
            <button
                type="button"
                className="select-trigger"
                onClick={toggleOpen}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                data-state={isOpen ? 'open' : 'closed'}
            >
                <span>{selectedLabel}</span>
                <motion.span
                    variants={chevronVariants}
                    animate={isOpen ? 'open' : 'closed'}
                    transition={{ duration: 0.2 }}
                >
                    <ChevronDown size={16} />
                </motion.span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="select-menu"
                        role="listbox"
                        aria-activedescendant={activeIndex >= 0 ? `select-option-${activeIndex}` : undefined}
                        initial="closed"
                        animate="open"
                        exit="closed"
                        variants={menuVariants}
                        style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
                    >
                        {options.map((option, index) => {
                            const isNextRegular = index < options.length - 1 && !options[index + 1].isSpecial;
                            return (
                                <div
                                    key={option.value}
                                    id={`select-option-${index}`}
                                    role="option"
                                    aria-selected={option.value === value}
                                    className="select-item"
                                    data-selected={option.value === value}
                                    data-active={index === activeIndex}
                                    data-special={option.isSpecial || undefined}
                                    onClick={() => handleSelect(option.value)}
                                    style={option.isSpecial && isNextRegular ? { marginBottom: '4px', borderBottom: '1px solid var(--separator-opaque)', borderRadius: '8px 8px 0 0', paddingBottom: '10px' } : undefined}
                                >
                                    {option.isSpecial && (
                                        <span className="select-item__dot" />
                                    )}
                                    {option.label}
                                </div>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
