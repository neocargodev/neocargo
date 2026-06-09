import { useState, useRef, useEffect, useCallback } from 'react';

export function useSelectLogic() {
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);

    const toggleOpen = useCallback(() => {
        setIsOpen((prev) => {
            if (!prev) setActiveIndex(-1); // Reset on open
            return !prev;
        });
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
        setActiveIndex(-1);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                close();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, close]);

    return {
        isOpen,
        containerRef,
        toggleOpen,
        close,
        activeIndex,
        setActiveIndex,
    };
}
