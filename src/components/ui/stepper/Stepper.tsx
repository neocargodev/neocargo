import { clsx } from 'clsx';
import { ChevronUp, ChevronDown } from 'lucide-react';
import './Stepper.styles.css';
import type { StepperProps } from './Stepper.types';

export function Stepper({
    value,
    onChange,
    min = 0,
    step = 1,
    prefix,
    suffix,
    className = '',
    align = 'center',
}: StepperProps) {
    return (
        <div className={clsx('ui-stepper', className)}>
            {prefix && <span className="ui-stepper__prefix">{prefix}</span>}
            <input
                type="number"
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
                className={clsx('ui-stepper__input', `ui-stepper__input--${align}`)}
            />
            {suffix && <span className="ui-stepper__suffix">{suffix}</span>}

            <div className="ui-stepper__controls">
                <button
                    type="button"
                    onClick={() => onChange(parseFloat((value + step).toFixed(2)))}
                    className="ui-stepper__btn"
                    tabIndex={0}
                    aria-label="Incrementar valor"
                >
                    <ChevronUp size={10} strokeWidth={3} />
                </button>
                <div className="ui-stepper__divider" />
                <button
                    type="button"
                    onClick={() => onChange(parseFloat(Math.max(min, value - step).toFixed(2)))}
                    className="ui-stepper__btn"
                    tabIndex={0}
                    aria-label="Decrementar valor"
                >
                    <ChevronDown size={10} strokeWidth={3} />
                </button>
            </div>
        </div>
    );
}
