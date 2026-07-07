'use client';

import { useState, useRef } from 'react';
import { clsx } from 'clsx';
import './SpotlightCard.styles.css';
import type { SpotlightCardProps } from './SpotlightCard.types';

/**
 * SpotlightCard — A solid dark card (NO glassmorphism) that features a sleek
 * hover-tracking spotlight effect. Used across the quote sections for a premium
 * but performant look.
 */
export function SpotlightCard({
    children,
    className,
    as: Tag = 'div',
    noPadding = false,
}: SpotlightCardProps) {
    const divRef = useRef<HTMLDivElement>(null);
    const [isFocused, setIsFocused] = useState(false);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [opacity, setOpacity] = useState(0);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!divRef.current || isFocused) return;
        const rect = divRef.current.getBoundingClientRect();
        setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    return (
        <Tag
            ref={divRef}
            className={clsx('ui-spotlight-card', className)}
            onMouseMove={handleMouseMove}
            onFocus={() => { setIsFocused(true); setOpacity(1); }}
            onBlur={() => { setIsFocused(false); setOpacity(0); }}
            onMouseEnter={() => setOpacity(1)}
            onMouseLeave={() => setOpacity(0)}
        >
            <div
                className="ui-spotlight-card__glow"
                style={{
                    opacity,
                    // Dynamic spotlight glow tracking the mouse exactly over the entire card using theme accent glow variable
                    background: `radial-gradient(800px circle at ${position.x}px ${position.y}px, var(--color-accent-glow), transparent 40%)`,
                }}
            />
            <div
                className={clsx(
                    'ui-spotlight-card__content',
                    !noPadding && 'ui-spotlight-card__content--padded'
                )}
            >
                {children}
            </div>
        </Tag>
    );
}
