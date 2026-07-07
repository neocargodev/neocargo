'use client';

import { motion } from 'motion/react';
import Image from 'next/image';
import { fadeUp, scaleUp } from '../_client-quote/ClientQuoteScreen.animations';
import type { QuoteHeaderProps } from './QuoteHeader.types';
import './QuoteHeader.styles.css';

export const QuoteHeader = ({
    projectName,
    description,
    quoteNumber,
    createdAt,
    brandName,
    agencyName,
    contactName,
    shippingDate,
    deliveryDate,
    shippingAddress,
}: QuoteHeaderProps) => {
    const formattedDate = new Date(createdAt).toLocaleDateString('es-GT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

    const infoItems = [
        brandName && { label: 'Cliente', value: brandName, color: 'var(--color-accent)' },
        agencyName && { label: 'Agencia', value: agencyName, color: 'rgba(255, 255, 255, 0.4)' },
        contactName && { label: 'Contacto', value: contactName, color: 'rgba(255, 255, 255, 0.4)' },
    ].filter(Boolean) as { label: string; value: string; color: string }[];

    const formatAddress = (addr?: typeof shippingAddress) => {
        if (!addr) return '';
        const parts = [];
        if (addr.details) parts.push(addr.details);
        if (addr.zone && addr.zone !== 'none' && addr.zone !== '') parts.push(`Zona ${addr.zone}`);
        if (addr.municipality) parts.push(addr.municipality);
        if (addr.department) parts.push(addr.department);
        return parts.join(', ');
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('es-GT', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const logisticsItems = [
        shippingDate && { label: 'F. Envío', value: formatDate(shippingDate), color: '#3b82f6' },
        deliveryDate && { label: 'F. Entrega', value: formatDate(deliveryDate), color: '#10b981' },
        (shippingAddress?.details || shippingAddress?.municipality) && {
            label: 'Lugar de Envío',
            value: formatAddress(shippingAddress),
            color: '#f59e0b',
            isFullWidth: true
        },
    ].filter(Boolean) as { label: string; value: string; color: string; isFullWidth?: boolean }[];

    const titleClass = (projectName?.length || 0) > 35 ? 'cq-hero__title--long' :
        (projectName?.length || 0) > 15 ? 'cq-hero__title--medium' : 'cq-hero__title--short';

    return (
        <motion.header variants={fadeUp} className="cq-hero">
            <div className="cq-nav">
                <div className="cq-nav__logo">
                    <Image
                        src="/images/neo-cargo-logo.svg"
                        alt="Neo Cargo"
                        width={180}
                        height={40}
                        className="cq-nav__logo-img"
                        priority
                    />
                </div>
                <div className="cq-nav__meta">
                    <span>{formattedDate}</span>
                    <span className="opacity-30">|</span>
                    <span className="text-accent">#{quoteNumber}</span>
                </div>
            </div>

            <div className="cq-hero__content">
                <h1 className={`cq-hero__title ${titleClass}`}>
                    {projectName.split(' ').map((word: string, i: number) => (
                        <span key={i} className={i % 2 !== 0 ? 'text-accent' : ''}>
                            {word}{' '}
                        </span>
                    ))}
                </h1>

                {description && (
                    <p className="cq-hero__desc">{description}</p>
                )}
            </div>

            {infoItems.length > 0 && (
                <motion.div variants={scaleUp} className="cq-meta-grid">
                    {infoItems.map((item) => (
                        <div key={item.label} className="cq-meta-block" style={{ '--meta-color': item.color } as React.CSSProperties}>
                            <div className="cq-meta-block__header">
                                <span>{item.label}</span>
                            </div>
                            <span className="cq-meta-block__value">{item.value}</span>
                        </div>
                    ))}
                </motion.div>
            )}

            {logisticsItems.length > 0 && (
                <motion.div 
                    variants={scaleUp} 
                    className="cq-meta-grid" 
                    style={{ 
                        marginTop: '2rem', 
                        borderTop: '1px solid rgba(0, 0, 0, 0.05)', 
                        paddingTop: '2rem' 
                    }}
                >
                    {logisticsItems.map((item) => (
                        <div 
                            key={item.label} 
                            className="cq-meta-block" 
                            style={{ 
                                '--meta-color': item.color,
                                width: item.isFullWidth ? '100%' : 'auto',
                                maxWidth: item.isFullWidth ? 'none' : '220px'
                            } as React.CSSProperties}
                        >
                            <div className="cq-meta-block__header">
                                <span>{item.label}</span>
                            </div>
                            <span 
                                className="cq-meta-block__value" 
                                style={{ 
                                    fontSize: item.isFullWidth ? 'var(--text-base)' : 'var(--text-lg)',
                                    lineHeight: 1.4
                                }}
                            >
                                {item.value}
                            </span>
                        </div>
                    ))}
                </motion.div>
            )}
        </motion.header>
    );
};
