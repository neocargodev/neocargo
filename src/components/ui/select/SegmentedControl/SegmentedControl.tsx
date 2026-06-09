'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { SegmentedControlProps } from './SegmentedControl.types';
import { useSegmentedControl } from './SegmentedControl.logic';
import './SegmentedControl.styles.css';

export function SegmentedControl<T extends string = string>({
    options,
    value,
    onChange,
    className,
    size = 'sm'
}: SegmentedControlProps<T>) {
    const { handleSelect } = useSegmentedControl(value, onChange);

    return (
        <div className={cn('segmented-control', `segmented-control--${size}`, className)}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    className={cn(
                        'segmented-segment',
                        `segmented-segment--${size}`,
                        value === option.value && 'segmented-segment--active'
                    )}
                    onClick={() => handleSelect(option.value)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
