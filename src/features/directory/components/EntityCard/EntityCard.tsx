'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Clock, Pencil, Trash2 } from 'lucide-react';
import { ActionMenu } from '@/components/ui/action-menu';
import { EntityBadge } from '../EntityBadge/EntityBadge';

import { useEntityCardLogic, getRouteForType } from './EntityCard.logic';
import { EntityCardProps } from './EntityCard.types';
import './EntityCard.styles.css';



function useIsMobile(breakpoint = 640) {
    return useSyncExternalStore(
        (callback) => {
            const mql = window.matchMedia(`(max-width: ${breakpoint}px)`);
            mql.addEventListener('change', callback);
            return () => mql.removeEventListener('change', callback);
        },
        () => window.matchMedia(`(max-width: ${breakpoint}px)`).matches,
        () => false
    );
}

export function EntityCard({ item, onEdit, onDelete }: EntityCardProps) {
    const router = useRouter();
    const [isHovered, setIsHovered] = useState(false);
    const isMobile = useIsMobile();
    const {
        displayLabel,
        billingParts,
        approvedQuotes,
        lastWork
    } = useEntityCardLogic(item);

    const showData = isMobile || isHovered;





    const handleCardClick = () => {
        router.push(`/directory/${getRouteForType(item.type)}/${item.id}`);
    };

    return (
        <div
            onClick={handleCardClick}
            className="entity-card"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Top Section: Avatar + Info + Options */}
            <div className="entity-card-top">
                <div className="entity-card-avatar-wrap">
                    {item.logo_url ? (
                        <Image
                            src={item.logo_url}
                            alt={item.name}
                            width={48}
                            height={48}
                            className="entity-card-avatar-image"
                        />
                    ) : (
                        <div className="entity-card-avatar">
                            {item.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>

                <div className="entity-card-info">
                    <h3 className="entity-card-title">{item.name}</h3>
                    <EntityBadge type={item.type} label={displayLabel} />
                </div>

                <div className="entity-card-options">
                    <ActionMenu
                        options={[
                            {
                                label: 'Editar',
                                icon: Pencil,
                                onClick: () => onEdit?.(item),
                            },
                            {
                                label: 'Eliminar',
                                icon: Trash2,
                                onClick: () => onDelete?.(item),
                                danger: true,
                            },
                        ]}
                    />
                </div>
            </div>

            {/* Middle Section: Data Grid — CSS-only reveal on hover */}
            <div className={`entity-card-data-grid ${showData ? 'is-visible' : ''}`}>
                <div className="entity-data-item">
                    <span className="entity-data-label">Ingresos</span>
                    <div className="entity-data-value billing">
                        <span className="currency">Q</span>
                        <span className="integer">{billingParts.integer.replace(/[^\d\s,.]/g, '').trim()}</span>
                        <span className="decimal">{billingParts.decimal}</span>
                    </div>
                </div>

                <div className="entity-data-item">
                    <span className="entity-data-label">Cotizaciones</span>
                    <div className="entity-data-value projects">
                        <span className="project-dot" />
                        <span className="count">{approvedQuotes}</span>
                        <span className="status">Aprobadas</span>
                    </div>
                </div>
            </div>



            {/* Bottom Section: Footer */}
            <div className="entity-card-footer">
                <div className="entity-footer-content">
                    <Clock size={16} className="footer-icon" />
                    <span className="footer-text">Último trabajo: {lastWork}</span>
                </div>
            </div>
        </div>
    );
}
