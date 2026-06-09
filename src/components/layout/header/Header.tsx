'use client';

import React from 'react';
import { useHeaderLogic } from './Header.logic';
import { HeaderProps } from './Header.types';
import { cn } from '@/lib/utils/cn';
import { HeaderSearchBar } from '@/components/ui/input/HeaderSearchBar/HeaderSearchBar';
import { AddQuoteButton } from '@/components/ui/button/AddQuoteButton/AddQuoteButton';
import { useTheme } from '@/components/ui/theme-provider/ThemeProvider';
import { NotificationDropdown } from '@/components/ui/notification-dropdown/NotificationDropdown';
import { motion } from 'motion/react';
import { SunMedium, Moon, BellDot, Bell } from 'lucide-react';
import './Header.styles.css';

export function Header({ className }: HeaderProps) {
    const {
        title,
        leftSlot,
        centerSlot,
        rightSlot,
        hasNotifications,
        notificationsOpen,
        notifications,
        toggleNotifications,
        closeNotifications,
        markAllRead,
        handleClickNotification,
        handleNewQuote,
    } = useHeaderLogic();
    const { theme, setTheme } = useTheme();

    return (
        <header
            className={cn('header-container', className)}
        >
            <div className="header-inner">
                <div className="header-col-left">
                    {leftSlot || <HeaderSearchBar key="default-header-search" />}
                </div>

                <div className="header-col-title">
                    {title && <h1 className="header-title">{title}</h1>}
                </div>

                <div className="header-col-center">
                    {centerSlot}
                </div>

                <div className="header-col-right">
                    {rightSlot || (
                        <>
                            <div className="flex items-center gap-2">
                                <div className="dashboard-theme-toggle">
                                    <button
                                        type="button"
                                        className={cn(
                                            "relative z-10 w-[34px] h-[34px] flex items-center justify-center rounded-full transition-colors duration-200",
                                            theme === 'light' ? "text-label-primary" : "text-label-tertiary"
                                        )}
                                        onClick={() => setTheme('light')}
                                        aria-label="Tema claro"
                                    >
                                        <SunMedium size={16} />
                                        {theme === 'light' && (
                                            <motion.div
                                                layoutId="theme-toggle-pill"
                                                className="absolute inset-0 bg-bg-tertiary rounded-full border border-separator-opaque z-[-1]"
                                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                            />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className={cn(
                                            "relative z-10 w-[34px] h-[34px] flex items-center justify-center rounded-full transition-colors duration-200",
                                            theme === 'dark' ? "text-label-primary" : "text-label-tertiary"
                                        )}
                                        onClick={() => setTheme('dark')}
                                        aria-label="Tema oscuro"
                                    >
                                        <Moon size={16} />
                                        {theme === 'dark' && (
                                            <motion.div
                                                layoutId="theme-toggle-pill"
                                                className="absolute inset-0 bg-bg-tertiary rounded-full border border-separator-opaque z-[-1]"
                                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                            />
                                        )}
                                    </button>
                                </div>

                                <div className="relative">
                                    <button
                                        type="button"
                                        className="dashboard-notification-button"
                                        aria-label="Notificaciones"
                                        onClick={toggleNotifications}
                                    >
                                        {hasNotifications ? (
                                            <BellDot size={20} />
                                        ) : (
                                            <Bell size={20} />
                                        )}
                                    </button>
                                    <NotificationDropdown
                                        open={notificationsOpen}
                                        onClose={closeNotifications}
                                        notifications={notifications}
                                        onMarkAllRead={markAllRead}
                                        onClickNotification={handleClickNotification}
                                    />
                                </div>
                            </div>

                            <AddQuoteButton onClick={handleNewQuote} />
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
