export function useHorizontalStepperLogic(
    value: number,
    onChange: (val: number) => void,
    min: number = 0,
    max?: number,
    step: number = 1
) {
    const handleIncrement = () => {
        const newValue = parseFloat((value + step).toFixed(2));
        if (max === undefined || newValue <= max) {
            onChange(newValue);
        }
    };

    const handleDecrement = () => {
        const newValue = parseFloat((value - step).toFixed(2));
        if (newValue >= min) {
            onChange(newValue);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) val = 0;
        onChange(val);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) val = min;
        if (val < min) val = min;
        if (max !== undefined && val > max) val = max;
        onChange(val);
    };

    return {
        handleIncrement,
        handleDecrement,
        handleChange,
        handleBlur,
    };
}
