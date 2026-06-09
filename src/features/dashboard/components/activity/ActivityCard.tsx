import { useRef, forwardRef, useImperativeHandle } from 'react';
import { clsx } from 'clsx';
import { Card } from '@/components/ui/card/Card';
import type { DashboardActivityStatus } from '../../dashboard.types';
import type { ActivityCardProps } from './ActivityCard.types';
import './ActivityCard.styles.css';

export interface ActivityCardRef {
    playEntry: () => void;
    containerEl: HTMLDivElement | null;
}

const getStatusConfig = (status: DashboardActivityStatus) => {
    switch (status) {
        case 'aprobado':
        case 'accepted':
            return { label: 'Aprobada', className: 'badge--emerald' };
        case 'rechazado':
            return { label: 'Rechazada', className: 'badge--rose' };
        case 'negotiation':
        case 'negotiated':
            return { label: 'Negociación', className: 'badge--violet' };
        case 'discovery':
        case 'opened':
            return { label: 'Revisión', className: 'badge--blue' };
        case 'sent':
            return { label: 'Enviada', className: 'badge--amber' };
        default:
            return { label: status, className: 'badge--neutral' };
    }
};

const formatAmount = (amount?: number) => {
    if (amount === undefined || amount === null) return "0.00";
    return new Intl.NumberFormat('en-US').format(amount);
};

export const ActivityCard = forwardRef<ActivityCardRef, ActivityCardProps>(({ activities, isLoading, onClickActivity }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
        playEntry: () => { },
        get containerEl() { return containerRef.current; }
    }));

    return (
        <div ref={containerRef}>
            <Card className="activity-timeline-container h-full">
                <header className="activity-card-header px-1">
                    <h3>Actividad Reciente</h3>
                </header>

                <div className="activity-feed-grid">
                    {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="activity-event-card aec-skeleton">
                                {/* Row 1: Date & Badge */}
                                <div className="flex justify-between w-full mb-3">
                                    <div className="h-4 bg-(--fill-primary) w-1/4 rounded" />
                                    <div className="h-5 bg-(--fill-primary) w-1/5 rounded-full" />
                                </div>

                                {/* Row 2: Info & Amount */}
                                <div className="flex justify-between items-end w-full mt-2">
                                    <div className="flex-1 flex flex-col gap-2">
                                        <div className="h-5 bg-(--fill-primary) w-1/2 rounded" />
                                        <div className="h-4 bg-(--fill-primary) w-3/4 rounded" />
                                    </div>
                                    <div className="h-6 bg-(--fill-primary) w-1/4 rounded" />
                                </div>
                            </div>
                        ))
                    ) : activities && activities.length > 0 ? (
                        activities.map((item) => {
                            const statusObj = getStatusConfig(item.status);

                            return (
                                <article
                                    key={item.id}
                                    className="activity-event-card group relative"
                                    onClick={() => onClickActivity?.(item)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => { if (e.key === 'Enter') onClickActivity?.(item); }}
                                >
                                    <div className="aec-top-row">
                                        <span className="aec-date">
                                            {item.date}
                                        </span>
                                        <span className={clsx('badge', statusObj.className)}>
                                            {statusObj.label}
                                        </span>
                                    </div>

                                    <div className="aec-main-row">
                                        <div className="aec-client">
                                            <h4>{item.title}</h4>
                                            <p>{item.description}</p>
                                        </div>
                                        <div className="aec-amount">
                                            <span className="aec-currency">Q</span>
                                            <span className="aec-value">{formatAmount(item.amount)}</span>
                                        </div>
                                    </div>
                                </article>
                            );
                        })
                    ) : (
                        <div className="p-8 text-center text-(--label-secondary) bg-(--bg-tertiary) border border-(--separator-opaque) rounded-(--radius-2xl)">
                            No hay actividad reciente
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
});

ActivityCard.displayName = 'ActivityCard';
