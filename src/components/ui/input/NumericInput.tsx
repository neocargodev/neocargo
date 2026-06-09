import React, { useState, useRef, useCallback, useSyncExternalStore } from 'react';

/**
 * NumericInput Component
 * Handles numeric input with thousands separators (commas) and decimal precision.
 * Provides a "premium" feel by formatting the number as the user types.
 */

interface NumericInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
    value: number;
    onChange: (value: number) => void;
    precision?: number;
    allowNegative?: boolean;
}

/**
 * Simple "store" to hold focus state without triggering re-renders.
 * This lets us read focus state during render (required by react-hooks/refs rule)
 * via useSyncExternalStore, which is the React 19–approved escape hatch.
 */
function createFocusStore() {
    let focused = false;
    const listeners = new Set<() => void>();
    return {
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        getSnapshot: () => focused,
        set(val: boolean) {
            focused = val;
            listeners.forEach((l) => l());
        },
    };
}

export function NumericInput({
    value,
    onChange,
    precision = 2,
    allowNegative = false,
    ...props
}: NumericInputProps) {
    // Use an external store so focus state is readable during render
    const [focusStore] = useState(createFocusStore);
    const isFocused = useSyncExternalStore(
        focusStore.subscribe,
        focusStore.getSnapshot,
        focusStore.getSnapshot,
    );

    // Track whether the user is actively typing to avoid overwriting during edits
    const isTypingRef = useRef(false);

    const formatWithCommas = useCallback((val: string | number, checkFocus = false) => {
        if (val === '' || val === undefined || val === null) return '';

        let str = val.toString().replace(/,/g, '');

        // Handle negative sign
        const isNegative = str.startsWith('-');
        if (isNegative && !allowNegative) {
            str = str.replace('-', '');
        }

        const parts = str.split('.');

        // Add commas to integer part
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

        // Limit decimals to precision
        if (parts.length > 1) {
            parts[1] = parts[1].slice(0, precision);
            return parts[0] + '.' + parts[1];
        }

        // If it ends with a dot, keep it while typing
        if (str.endsWith('.') && checkFocus) {
            return parts[0] + '.';
        }

        return parts[0];
    }, [allowNegative, precision]);

    // Internal display state — seeded from the external value
    const [displayValue, setDisplayValue] = useState(() =>
        formatWithCommas(value === 0 ? '' : value),
    );

    // Derive the display value: when not focused and not typing, always show
    // the formatted version of the external value prop (keeping in sync with parent).
    const shownValue = isFocused ? displayValue : formatWithCommas(value === 0 ? '' : value);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value;
        isTypingRef.current = true;

        // Allow only digits, commas, dots, and minus sign
        let cleanInput = input.replace(/[^0-9,.-]/g, '');

        // Prevent multiple dots
        const dotParts = cleanInput.split('.');
        if (dotParts.length > 2) {
            cleanInput = dotParts[0] + '.' + dotParts.slice(1).join('');
        }

        // Prevent multiple minus signs or minus sign in middle
        if (cleanInput.includes('-')) {
            const hasMinus = cleanInput.startsWith('-');
            cleanInput = (hasMinus ? '-' : '') + cleanInput.replace(/-/g, '');
        }

        // Update display with formatted version
        const formatted = formatWithCommas(cleanInput, true);
        setDisplayValue(formatted);

        // Parse raw numeric value for the parent
        const rawValue = cleanInput.replace(/,/g, '');
        const numericValue = parseFloat(rawValue);

        if (!isNaN(numericValue)) {
            onChange(numericValue);
        } else if (cleanInput === '' || cleanInput === '-') {
            onChange(0);
        }
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
        focusStore.set(true);
        // Ensure display is formatted on focus
        setDisplayValue(formatWithCommas(value === 0 ? '' : value));
        props.onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        focusStore.set(false);
        isTypingRef.current = false;
        // Final cleanup: remove trailing dots and fix formatting
        setDisplayValue(formatWithCommas(value === 0 ? '' : value));
        props.onBlur?.(e);
    };

    return (
        <input
            {...props}
            type="text"
            value={shownValue}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            inputMode="decimal"
        />
    );
}
