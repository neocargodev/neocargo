'use client';

import { useNavbarLogic } from './Navbar.logic';
import { Portal } from '@/components/ui/portal/Portal';
import type { NavbarProps } from './Navbar.types';
import './Navbar.styles.css';

/**
 * Mobile Bottom Navigation Bar.
 * Separated from Sidebar to follow conventions.
 */
export function Navbar({ activePath: propActivePath }: NavbarProps) {
    const { navItems, isMobile, isItemActive, navigateTo } = useNavbarLogic(propActivePath);

    // Only render on mobile
    if (!isMobile) return null;

    const renderNavItem = (item: typeof navItems[0]) => {
        const isActive = isItemActive(item);
        const Icon = item.icon;

        return (
            <div
                key={item.id}
                className="navbar-item-container relative"
            >
                <button
                    type="button"
                    className="navbar-item relative z-10"
                    aria-label={item.label}
                    onClick={() => navigateTo(item.path)}
                >
                    <div
                        className="flex items-center justify-center"
                        style={{
                            color: isActive ? 'white' : 'var(--label-secondary)',
                            transition: 'color 0.2s ease'
                        }}
                    >
                        <Icon size={20} />
                    </div>
                </button>

                {isActive && (
                    <div
                        className="navbar-pill absolute inset-0 z-0"
                        style={{
                            borderRadius: '999px',
                            backgroundColor: 'var(--primary)',
                        }}
                    />
                )}
            </div>
        );
    };

    return (
        <Portal>
            <nav className="navbar-mobile">
                <div className="navbar-nav">
                    {navItems.map(renderNavItem)}
                </div>
            </nav>
        </Portal>
    );
}

