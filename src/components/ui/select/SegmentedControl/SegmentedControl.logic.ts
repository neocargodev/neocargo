export const useSegmentedControl = <T extends string>(
    value: T,
    onChange: (value: T) => void
) => {
    const handleSelect = (newValue: T) => {
        if (newValue !== value) {
            onChange(newValue);
        }
    };

    return {
        handleSelect
    };
};
