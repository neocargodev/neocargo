import { useRouter, usePathname } from 'next/navigation';
import { useSidebarLogic } from '../sidebar/Sidebar.logic';
import { useIsMobile } from '@/hooks/useIsMobile';
import type { NavItem } from '../sidebar/Sidebar.types';

/**
 * Hook that encapsulates Navbar logic:
 * - Gets navigation items from shared sidebar logic
 * - Determines active path
 * - Provides navigation handler
 * - Controls mobile-only visibility
 */
export function useNavbarLogic(propActivePath?: string) {
    const pathname = usePathname();
    const router = useRouter();
    const activePath = propActivePath ?? pathname;
    const { navItems } = useSidebarLogic();
    const isMobile = useIsMobile();

    const isItemActive = (item: NavItem) => {
        let active = item.path === '/dashboard'
            ? activePath === '/dashboard'
            : activePath.startsWith(item.path);

        if (active && item.path !== '/dashboard') {
            const moreSpecificMatch = navItems.some(
                (other) =>
                    other.id !== item.id &&
                    other.path.startsWith(item.path) &&
                    other.path.length > item.path.length &&
                    activePath.startsWith(other.path)
            );
            if (moreSpecificMatch) active = false;
        }

        return active;
    };

    const navigateTo = (path: string) => router.push(path);

    return {
        navItems,
        isMobile,
        activePath,
        isItemActive,
        navigateTo,
    };
}
