'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { AvatarProps } from './Avatar.types';
import { useAvatarLogic } from './Avatar.logic';
import './Avatar.styles.css';

/**
 * Componente Avatar reutilizable.
 * Sigue el sistema de diseño Mac Estudios Cotizaciones.
 */
export const Avatar: React.FC<AvatarProps> = ({
    src,
    name,
    size = 'md',
    className,
    onClick,
}) => {
    const { initials } = useAvatarLogic({ name });

    return (
        <div
            className={cn(
                'avatar',
                `avatar--${size}`,
                className
            )}
            onClick={onClick}
        >
            {src ? (
                <Image
                    src={src}
                    alt={name || 'User avatar'}
                    fill
                    sizes={
                        size === 'sm' ? '32px' :
                            size === 'md' ? '40px' :
                                size === 'lg' ? '48px' :
                                    '120px'
                    }
                    className="avatar-image"
                    style={{ objectPosition: '50% 60%' }}
                />
            ) : (
                <span className="avatar-initials">
                    {initials}
                </span>
            )}
        </div>
    );
};

Avatar.displayName = 'Avatar';
