'use client';

import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { SelectLevel1Props } from './SelectLevel1.types';
import { useSelectLevel1Logic } from './SelectLevel1.logic';
import { menuVariants, chevronVariants } from './SelectLevel1.animations';
import './SelectLevel1.styles.css';

export function SelectLevel1({ value, onChange, options, placeholder = 'Seleccionar...', className = '', disabled = false }: SelectLevel1Props) {
    const { isOpen, toggleOpen, close, containerRef } = useSelectLevel1Logic();

    const selectedOption = options.find((opt) => opt.value === value);
    const selectedLabel = selectedOption?.label || placeholder;
    const mobileLabel = selectedOption?.mobileLabel;

    const handleSelect = (val: string) => {
        onChange(val);
        close();
    };

    return (
        <div className={`select-level-1-container ${className}${disabled ? ' disabled' : ''}`} ref={containerRef}>
            <button
                type="button"
                className="select-level-1-trigger"
                onClick={disabled ? undefined : toggleOpen}
                data-state={isOpen ? 'open' : 'closed'}
                disabled={disabled}
            >
                <span className="select-level-1-label">{selectedLabel}</span>
                {mobileLabel && (
                    <span className="select-level-1-mobile-label">{mobileLabel}</span>
                )}
                <motion.span
                    className="select-level-1-chevron"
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
                        className="select-level-1-menu"
                        initial="closed"
                        animate="open"
                        exit="closed"
                        variants={menuVariants}
                        style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
                    >
                        {options.map((option) => (
                            <div
                                key={option.value}
                                className="select-level-1-item"
                                data-selected={option.value === value}
                                onClick={() => handleSelect(option.value)}
                            >
                                {option.label}
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
