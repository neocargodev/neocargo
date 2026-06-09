'use client';

import { useState, useRef, useEffect } from 'react';

export function useSearchableSelectLogic() {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const toggleOpen = () => setIsOpen(!isOpen);
    const close = () => {
        setIsOpen(false);
        setSearchQuery('');
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                close();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return {
        isOpen,
        setIsOpen,
        toggleOpen,
        close,
        searchQuery,
        setSearchQuery,
        containerRef
    };
}
