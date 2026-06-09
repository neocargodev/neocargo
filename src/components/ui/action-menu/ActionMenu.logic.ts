import { useState, useRef, useEffect } from 'react';

export const useActionMenu = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, isFlipped: false });
    const menuRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node) &&
                triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        const handleScroll = () => {
            if (isOpen) setIsOpen(false);
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            window.addEventListener('scroll', handleScroll, true);
            window.addEventListener('resize', handleScroll);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleScroll);
        };
    }, [isOpen]);

    const toggleMenu = (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!isOpen && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const menuHeight = 220; // Estimated height for safety (menu items + padding)
            const spaceBelow = window.innerHeight - rect.bottom;

            // Flip if space below is insufficient AND there is more space above
            const shouldFlip = spaceBelow < menuHeight && rect.top > spaceBelow;

            setMenuPosition({
                top: shouldFlip ? rect.top + window.scrollY : rect.bottom + window.scrollY,
                left: rect.left + window.scrollX + rect.width,
                isFlipped: shouldFlip
            });
        }

        setIsOpen(!isOpen);
    };

    const handleOptionClick = (e: React.MouseEvent, onClick: () => void) => {
        e.stopPropagation();
        setIsOpen(false);
        onClick();
    };

    return {
        isOpen,
        menuRef,
        triggerRef,
        menuPosition,
        toggleMenu,
        handleOptionClick,
    };
};
