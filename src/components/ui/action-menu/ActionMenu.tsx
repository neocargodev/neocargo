'use client';

import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { clsx } from 'clsx';
import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { Portal } from '@/components/ui/portal/Portal';
import { useActionMenu } from './ActionMenu.logic';
import type { ActionMenuProps } from './ActionMenu.types';
import './ActionMenu.styles.css';

export function ActionMenu({ options, className, align = 'right' }: ActionMenuProps) {
    const { isOpen, menuRef, triggerRef, menuPosition, toggleMenu, handleOptionClick } = useActionMenu();

    return (
        <div className={clsx('action-menu-wrapper', className)}>
            <div ref={triggerRef}>
                <IconButton
                    icon={MoreHorizontal}
                    variant="default"
                    size="md"
                    onClick={toggleMenu}
                    aria-label="Más opciones"
                    title="Más opciones"
                    className={isOpen ? 'action-menu-trigger--active' : ''}
                />
            </div>

            {isOpen && (
                <Portal>
                    <div
                        className={clsx(
                            'action-menu-dropdown',
                            `action-menu-dropdown--${align}`,
                            'action-menu-dropdown--portal',
                            menuPosition.isFlipped && 'action-menu-dropdown--flipped'
                        )}
                        ref={menuRef}
                        style={{
                            position: 'fixed',
                            top: `${menuPosition.top - window.scrollY + (menuPosition.isFlipped ? -8 : 8)}px`,
                            left: `${menuPosition.left - window.scrollX}px`,
                            '--base-x': align === 'right' ? '-100%' : '0%',
                            '--base-y': menuPosition.isFlipped ? '-100%' : '0%'
                        } as React.CSSProperties}
                    >
                        {options.map((option, idx) => {
                            const Icon = option.icon;
                            return (
                                <button
                                    key={idx}
                                    className={clsx(
                                        'action-menu-item',
                                        option.danger && 'action-menu-item--danger'
                                    )}
                                    onClick={(e) => handleOptionClick(e, option.onClick)}
                                    aria-label={option.label}
                                    title={option.label}
                                >
                                    <Icon size={16} className="action-menu-item-icon" />
                                    <span>{option.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </Portal>
            )}
        </div>
    );
}
