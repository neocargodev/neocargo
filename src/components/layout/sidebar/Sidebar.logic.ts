import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Grid2x2, ListChecks, Users } from 'lucide-react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';
import type { NavItem } from './Sidebar.types';

export function useSidebarLogic() {
    const router = useRouter();
    const supabase = useSupabase();

    const navItems: NavItem[] = [
        { id: 'dashboard', path: '/dashboard', icon: Grid2x2, label: 'Dashboard' },
        { id: 'quotes', path: '/dashboard/quotes', icon: FileText, label: 'Cotizaciones' },
        { id: 'directory', path: '/directory', icon: Users, label: 'Directorio' },
        { id: 'templates', path: '/templates', icon: ListChecks, label: 'Templates' },
        // { id: 'catalog', path: '/catalog', icon: Package, label: 'Catálogo' },
    ];

    const bottomItems: NavItem[] = [];

    // Avatar Popover state
    const [avatarPopoverOpen, setAvatarPopoverOpen] = useState(false);

    const toggleAvatarPopover = useCallback(() => {
        setAvatarPopoverOpen(prev => !prev);
    }, []);

    const closeAvatarPopover = useCallback(() => {
        setAvatarPopoverOpen(false);
    }, []);

    const handleSettings = useCallback(() => {
        router.push('/settings');
    }, [router]);

    const handleLogout = useCallback(async () => {
        try {
            await supabase.auth.signOut();
            router.push('/login');
        } catch {
            showToast('error', 'Error al cerrar sesión');
        }
    }, [router, supabase]);

    return {
        navItems,
        bottomItems,
        avatarPopoverOpen,
        toggleAvatarPopover,
        closeAvatarPopover,
        handleSettings,
        handleLogout,
    };
}
