import { useHeaderStore } from '@/stores/header.store';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useRouter } from 'next/navigation';
import { useState, useCallback, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { NotificationItem } from '@/components/ui/notification-dropdown/NotificationDropdown.types';
import { unwrapJoin, formatRelativeTime } from '@/lib/utils';
import { logger } from '@/lib/logger';

interface ActivityQuoteJoin {
    quote_number?: string;
    project_name?: string;
    brands?: { name?: string } | { name?: string }[] | null;
}

interface ActivityLogRow {
    id: string;
    action: string;
    created_at: string;
    quote_id: string | null;
    quotes: ActivityQuoteJoin | ActivityQuoteJoin[] | null;
}

export function useHeaderLogic() {
    const { title, leftSlot, centerSlot, rightSlot } = useHeaderStore();
    const isMobile = useIsMobile();
    const router = useRouter();

    // Notifications state
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);

    const hasNotifications = notifications.some(n => !n.read);

    // Fetch real notifications from activity_log
    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const { data, error } = await supabase
                    .from('activity_log')
                    .select(`
                        id,
                        action,
                        created_at,
                        quote_id,
                        quotes (
                            quote_number,
                            project_name,
                            brands (name)
                        )
                    `)
                    .order('created_at', { ascending: false })
                    .limit(10);

                if (error || !data) return;

                const actionLabels: Record<string, { title: string; type: NotificationItem['type'] }> = {
                    sent: { title: 'Cotización enviada', type: 'sent' },
                    accepted: { title: 'Cotización aceptada', type: 'accepted' },
                    rejected: { title: 'Cotización rechazada', type: 'rejected' },
                    opened: { title: 'Cotización vista', type: 'viewed' },
                };

                const mapped: NotificationItem[] = (data as ActivityLogRow[]).map((act) => {
                    const quoteJoin = unwrapJoin(act.quotes);
                    const quoteBrands = quoteJoin?.brands;
                    const brandName = unwrapJoin(quoteBrands)?.name || '';
                    const projectName = quoteJoin?.project_name || quoteJoin?.quote_number || '';
                    const label = actionLabels[act.action] || { title: 'Actividad', type: 'sent' as const };

                    const dateObj = new Date(act.created_at);
                    const timeStr = formatRelativeTime(act.created_at);
                    const diffD = Math.floor((Date.now() - dateObj.getTime()) / 86400000);

                    return {
                        id: act.id || `act-${act.created_at}`,
                        type: label.type,
                        title: label.title,
                        description: brandName
                            ? `${brandName} — ${projectName}`
                            : projectName,
                        time: timeStr,
                        read: diffD > 2, // Mark as read if older than 2 days
                        quoteId: act.quote_id || undefined,
                    };
                });

                setNotifications(mapped);
            } catch (err) {
                logger.error('Header data fetch failed', { error: err });
            }
        };

        fetchNotifications();
    }, []);

    const toggleNotifications = useCallback(() => {
        setNotificationsOpen(prev => !prev);
    }, []);

    const closeNotifications = useCallback(() => {
        setNotificationsOpen(false);
    }, []);

    const markAllRead = useCallback(() => {
        setNotifications([]);
    }, []);

    const handleClickNotification = useCallback((item: NotificationItem) => {
        // Mark as read
        setNotifications(prev =>
            prev.map(n => n.id === item.id ? { ...n, read: true } : n)
        );
        setNotificationsOpen(false);

        // Navigate to quote if available
        if (item.quoteId) {
            router.push(`/dashboard/quotes/${item.quoteId}/edit`);
        }
    }, [router]);

    const handleNewQuote = () => {
        router.push('/dashboard/quotes/new');
    };

    return {
        title,
        leftSlot,
        centerSlot,
        rightSlot,
        isMobile,
        hasNotifications,
        notificationsOpen,
        notifications,
        toggleNotifications,
        closeNotifications,
        markAllRead,
        handleClickNotification,
        handleNewQuote,
    };
}
