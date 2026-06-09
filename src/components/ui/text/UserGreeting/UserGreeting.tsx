'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { UserGreetingProps } from './UserGreeting.types';
import { useUserGreeting } from './UserGreeting.logic';
import './UserGreeting.styles.css';

export function UserGreeting({ name = 'Marco', className }: UserGreetingProps) {
    const { } = useUserGreeting();

    return (
        <div className={cn('user-greeting', className)}>
            <span>Hola, {name}</span>
            <picture>
                <source srcSet="https://fonts.gstatic.com/s/e/notoemoji/latest/1f609/512.webp" type="image/webp" />
                <img
                    src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f609/512.gif"
                    alt="😉"
                    width="32"
                    height="32"
                    className="user-greeting-emoji"
                />
            </picture>
        </div>
    );
}
