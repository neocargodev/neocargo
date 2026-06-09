'use client';

import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import type { SwitchProps } from './Switch.types';
import './Switch.styles.css';

export function Switch({ checked, onChange, label, disabled = false, className = '' }: SwitchProps) {
    return (
        <div className={`ui-switch ${disabled ? 'ui-switch--disabled' : ''} ${className}`}>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                className={`ui-switch__track ${checked ? 'ui-switch__track--on' : ''}`}
                onClick={() => onChange(!checked)}
            >
                <motion.div 
                    className="ui-switch__thumb"
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                    {checked ? (
                        <Check size={14} strokeWidth={3} className="ui-switch__icon--on" />
                    ) : (
                        <X size={14} strokeWidth={3} className="ui-switch__icon--off" />
                    )}
                </motion.div>
            </button>
            {label && (
                <span 
                    className="ui-switch__label"
                    onClick={() => !disabled && onChange(!checked)}
                >
                    {label}
                </span>
            )}
        </div>
    );
}
