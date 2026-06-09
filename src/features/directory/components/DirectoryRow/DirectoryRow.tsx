'use client';

import React from 'react';
import { Mail, Phone, FileText, User, Building2, Briefcase } from 'lucide-react';
import { DirectoryItem } from '../../useDirectory';
import './DirectoryRow.styles.css';

interface DirectoryRowProps {
    item: DirectoryItem;
}

export function DirectoryRow({ item }: DirectoryRowProps) {
    const getTypeIcon = (type: DirectoryItem['type']) => {
        switch (type) {
            case 'agencia': return <Building2 size={16} />;
            case 'marca': return <Briefcase size={16} />;
            case 'contacto': return <User size={16} />;
        }
    };

    const typeLabel = item.type;

    return (
        <div className="directory-row">
            <div className="item-main-info">
                <span className="item-name">{item.name}</span>
                {item.notes && <span className="item-notes">{item.notes}</span>}
            </div>

            <div className="item-type">
                <div className={`type-badge type-${item.type}`}>
                    <span className="type-badge-icon">{getTypeIcon(item.type)}</span>
                    <span className="hidden sm:inline">{typeLabel}</span>
                </div>
            </div>

            <div className="item-contact-info">
                {item.email && (
                    <div className="contact-detail">
                        <Mail size={14} />
                        <span>{item.email}</span>
                    </div>
                )}
                {item.phone && (
                    <div className="contact-detail">
                        <Phone size={14} />
                        <span>{item.phone}</span>
                    </div>
                )}
            </div>

            <div className="item-actions">
                <button className="btn-icon" title="Ver detalles">
                    <FileText size={18} />
                </button>
            </div>
        </div>
    );
}
