'use client';

import { useState, useRef, useEffect } from 'react';
import { CheckCircle2, XCircle, Clock, FileEdit, Eye, ChevronDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { QuoteStatus } from '@/features/quotes/quotes.types';
import type { QuoteStatusBadgeProps } from './QuoteStatusBadge.types';
import './QuoteStatusBadge.styles.css';

const STATUS_CONFIG: Record<string, { label: string; icon: LucideIcon }> = {
    draft: { label: 'Borrador', icon: FileEdit },
    sent: { label: 'Enviada', icon: Clock },
    opened: { label: 'Abierta', icon: Eye },
    accepted: { label: 'Aceptada', icon: CheckCircle2 },
    rejected: { label: 'Rechazada', icon: XCircle },
};

const ALL_STATUSES: QuoteStatus[] = ['draft', 'sent', 'opened', 'accepted', 'rejected'];

export function QuoteStatusBadge({ status, className = '', onStatusChange }: QuoteStatusBadgeProps) {
    const config = STATUS_CONFIG[status] || { label: status, icon: Clock };
    const Icon = config.icon;
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open]);

    if (!onStatusChange) {
        return (
            <span className={`quote-status-badge quote-status-badge--${status} ${className}`}>
                <Icon size={14} />
                <span className="quote-status-badge__label">{config.label}</span>
            </span>
        );
    }

    return (
        <div className="quote-status-badge__wrapper" ref={ref}>
            <button
                type="button"
                className={`quote-status-badge quote-status-badge--${status} quote-status-badge--interactive ${className}`}
                onClick={() => setOpen(prev => !prev)}
            >
                <Icon size={14} />
                <span className="quote-status-badge__label">{config.label}</span>
                <ChevronDown size={12} className={`quote-status-badge__chevron ${open ? 'quote-status-badge__chevron--open' : ''}`} />
            </button>
            {open && (
                <div className="quote-status-badge__dropdown">
                    {ALL_STATUSES.map((s) => {
                        const cfg = STATUS_CONFIG[s];
                        const StatusIcon = cfg.icon;
                        return (
                            <button
                                key={s}
                                type="button"
                                className={`quote-status-badge__option quote-status-badge__option--${s} ${s === status ? 'quote-status-badge__option--active' : ''}`}
                                onClick={() => {
                                    onStatusChange(s);
                                    setOpen(false);
                                }}
                            >
                                <StatusIcon size={14} />
                                <span>{cfg.label}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
