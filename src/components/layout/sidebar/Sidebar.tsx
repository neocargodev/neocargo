'use client';

import { forwardRef, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { SidebarProps, NavItem } from './Sidebar.types';
import { useSidebarLogic } from './Sidebar.logic';
import { useIsMobile } from '@/hooks/useIsMobile';
import { sidebarPillTransition } from './Sidebar.animations';
import './Sidebar.styles.css';

import { Portal } from '@/components/ui/portal/Portal';
import { Avatar } from '@/components/ui/avatar/Avatar';
import { AvatarPopover } from '@/components/ui/avatar-popover/AvatarPopover';
import { cn } from '@/lib/utils/cn';

// Versión completamente estática para debugging
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(({ activePath: propActivePath }, ref) => {
    const pathname = usePathname();
    const activePath = propActivePath ?? pathname;
    const [isCollapsed, setIsCollapsed] = useState(false);
    const {
        navItems,
        bottomItems,
        avatarPopoverOpen,
        toggleAvatarPopover,
        closeAvatarPopover,
        handleSettings,
        handleSecurity,
        handleLogout,
        companyName,
        companyEmail,
    } = useSidebarLogic();
    const isMobile = useIsMobile();

    useEffect(() => {
        document.documentElement.dataset.sidebar = isCollapsed ? 'collapsed' : 'expanded';

        return () => {
            document.documentElement.dataset.sidebar = 'expanded';
        };
    }, [isCollapsed]);

    // Only render on desktop
    if (isMobile) return null;


    const renderNavItem = (item: NavItem) => {
        // Exact match for dashboard root
        let isActive = item.path === '/dashboard'
            ? activePath === '/dashboard'
            : activePath.startsWith(item.path);

        // If a more-specific sibling also matches, this shorter path is NOT active.
        // e.g. /dashboard/quotes should NOT be active when on /dashboard/quotes/trash
        if (isActive && item.path !== '/dashboard') {
            const moreSpecificMatch = navItems.some(
                (other) =>
                    other.id !== item.id &&
                    other.path.startsWith(item.path) &&
                    other.path.length > item.path.length &&
                    activePath.startsWith(other.path)
            );
            if (moreSpecificMatch) isActive = false;
        }
        const Icon = item.icon;

        return (
            <div
                key={item.id}
                className="sidebar-item-container relative group"
            >
                <Link
                    className={cn(
                        "sidebar-item relative z-10 transition-colors duration-200",
                        isActive && "sidebar-item--active"
                    )}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    href={item.path}
                >
                    <div className="sidebar-icon-wrapper flex items-center justify-center pointer-events-none">
                        <Icon size={18} />
                    </div>
                    <span className="sidebar-item__label">{item.label}</span>
                </Link>

                <span className="sidebar-item__tooltip">{item.label}</span>

                {isActive && (
                    <motion.div
                        layoutId="sidebar-active-pill"
                        className="sidebar-pill absolute inset-0 z-0"
                        style={{
                            backgroundColor: 'var(--primary)',
                            borderRadius: '999px'
                        }}
                        transition={sidebarPillTransition}
                    />
                )}
            </div>
        );
    };

    return (
        <Portal>
            <aside
                className={cn('sidebar', isCollapsed && 'sidebar--collapsed')}
                ref={ref}
            >
                <div className="sidebar-logo-container">
                    <Image
                        src="/images/neo-cargo-logo.svg"
                        alt="Neo Cargo Logo"
                        className="sidebar-logo-img sidebar-logo-light"
                        width={130}
                        height={44}
                        priority
                    />
                    <Image
                        src="/images/neo-cargo-logo.svg"
                        alt="Neo Cargo Logo"
                        className="sidebar-logo-img sidebar-logo-dark"
                        width={130}
                        height={44}
                        priority
                    />
                </div>

                <nav className="sidebar-nav" aria-label="Navegación principal">
                    {navItems.map(renderNavItem)}
                </nav>

                <div className="sidebar-bottom">
                    {bottomItems.map(renderNavItem)}
                    <button
                        type="button"
                        className="sidebar-collapse-toggle"
                        onClick={() => setIsCollapsed((prev) => !prev)}
                        aria-label={isCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
                    >
                        <span className="sidebar-collapse-toggle__icon">
                            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                        </span>
                        <span className="sidebar-collapse-toggle__label">Colapsar</span>
                    </button>
                    <div className="relative">
                        <Avatar
                            name={companyName ? companyName.trim().charAt(0).toUpperCase() : ''}
                            size="md"
                            className="avatar--primary cursor-pointer"
                            onClick={toggleAvatarPopover}
                        />
                        <AvatarPopover
                            open={avatarPopoverOpen}
                            onClose={closeAvatarPopover}
                            companyName={companyName}
                            email={companyEmail}
                            onSettings={handleSettings}
                            onSecurity={handleSecurity}
                            onLogout={handleLogout}
                        />
                    </div>
                </div>
            </aside>
        </Portal>
    );
});

Sidebar.displayName = 'Sidebar';
