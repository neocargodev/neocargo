'use client';

import { createPortal } from 'react-dom';
import { usePortalLogic } from './Portal.logic';
import type { PortalProps } from './Portal.types';
import './Portal.styles.css';

/**
 * Portal component to render children into the #portal-root element.
 * Useful for fixed elements like menus, sidebars, and modals to avoid
 * CSS context issues (like transforms breaking position: fixed).
 */
export function Portal({ children }: PortalProps) {
    const { mounted, getPortalRoot } = usePortalLogic();

    if (!mounted) return null;

    const portalRoot = getPortalRoot();
    if (!portalRoot) return <>{children}</>;

    return createPortal(children, portalRoot);
}
