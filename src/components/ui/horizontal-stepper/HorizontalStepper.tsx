import { clsx } from "clsx";
import { Minus, Plus } from "lucide-react";
import "./HorizontalStepper.styles.css";
import type { HorizontalStepperProps } from "./HorizontalStepper.types";
import { useHorizontalStepperLogic } from "./HorizontalStepper.logic";

export function HorizontalStepper({
    value,
    onChange,
    min = 0,
    max,
    step = 1,
    theme = 'default',
    className,
}: HorizontalStepperProps) {
    const { handleIncrement, handleDecrement, handleChange, handleBlur } =
        useHorizontalStepperLogic(value, onChange, min, max, step);

    return (
        <div className={clsx("ui-horizontal-stepper", `ui-horizontal-stepper--${theme}`, className)}>
            <button
                type="button"
                className="ui-horizontal-stepper__btn ui-horizontal-stepper__btn--left"
                onClick={handleDecrement}
                disabled={value <= min}
                aria-label="Disminuir valor"
            >
                <Minus size={14} strokeWidth={2.5} />
            </button>
            <input
                type="number"
                className="ui-horizontal-stepper__input"
                value={value}
                onChange={handleChange}
                onBlur={handleBlur}
                min={min}
                max={max}
                step={step}
                aria-label="Valor numérico"
            />
            <button
                type="button"
                className="ui-horizontal-stepper__btn ui-horizontal-stepper__btn--right"
                onClick={handleIncrement}
                disabled={max !== undefined && value >= max}
                aria-label="Aumentar valor"
            >
                <Plus size={14} strokeWidth={2.5} />
            </button>
        </div>
    );
}
