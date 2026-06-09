'use client';

import React from 'react';
import { FormFieldProps } from './FormField.types';
import { useFormFieldLogic } from './FormField.logic';
import './FormField.styles.css';

/**
 * FormField — A standardized input field with label and error support.
 * Follows the project's "Apple HIG" style and conventions.
 */
export function FormField({
    label,
    error,
    helperText,
    className = '',
    onFocus,
    onBlur,
    ...props
}: FormFieldProps) {
    const { onFocus: handleFocus, onBlur: handleBlur } = useFormFieldLogic();

    return (
        <div className={`form-field-container ${className}`}>
            <label className="form-field-label">{label}</label>
            <div className="form-field-input-wrapper">
                <input
                    className="form-field-input"
                    data-error={!!error}
                    onFocus={(e) => {
                        handleFocus();
                        onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        handleBlur();
                        onBlur?.(e);
                    }}
                    {...props}
                />
            </div>
            {error && <span className="form-field-error-text">{error}</span>}
            {helperText && !error && (
                <span className="form-field-helper-text">{helperText}</span>
            )}
        </div>
    );
}
