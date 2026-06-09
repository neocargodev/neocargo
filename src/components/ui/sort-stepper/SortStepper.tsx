import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useSortStepper } from './SortStepper.logic';
import type { SortStepperProps } from './SortStepper.types';
import './SortStepper.styles.css';

export function SortStepper({ direction, onSort, className }: SortStepperProps) {
    const { handleUpClick, handleDownClick } = useSortStepper(direction, onSort);

    return (
        <div className={cn('sort-stepper', className)}>
            <button
                type="button"
                className={cn('sort-stepper__btn', direction === 'asc' && 'sort-stepper__btn--active')}
                onClick={handleUpClick}
                aria-label="Ordenar ascendente"
            >
                <ChevronUp size={10} strokeWidth={2.5} />
            </button>
            <div className="sort-stepper__divider" />
            <button
                type="button"
                className={cn('sort-stepper__btn', direction === 'desc' && 'sort-stepper__btn--active')}
                onClick={handleDownClick}
                aria-label="Ordenar descendente"
            >
                <ChevronDown size={10} strokeWidth={2.5} />
            </button>
        </div>
    );
}
