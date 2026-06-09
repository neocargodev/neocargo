import { Lock, Pencil, Save, Copy, Link2, MoreVertical, BookmarkPlus, Eye, Trash2, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { SelectLevel1 } from '@/components/ui/select/SelectLevel1';
import { Switch } from '@/components/ui/switch/Switch';
import { QuoteStatusBadge } from '@/features/quotes';
import { NumericInput } from '@/components/ui/input/NumericInput';

import { EditorTopbarProps } from './EditorTopbar.types';
import { showToast } from '@/components/ui/toast/Toast';
import './EditorTopbar.styles.css';

export function EditorTopbar({
    currency,
    exchangeRate,
    accessCode,
    allowClientApproval,
    readOnly = false,
    status,
    quoteId,
    hasAgencyCommission,
    uniqueViewers,
    onCurrencyChange,
    onExchangeRateChange,
    onAccessCodeChange,
    onAllowClientApprovalChange,
    onStatusChange,
    onSaveDraft,
    onSendLink,
    onSaveAsTemplate,
    onDuplicate,
    onDelete,
    onDownload,
}: EditorTopbarProps) {
    const router = useRouter();
    const [moreMenuOpen, setMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef<HTMLDivElement>(null);

    // Send link popover
    const [sendMenuOpen, setSendMenuOpen] = useState(false);
    const sendMenuRef = useRef<HTMLDivElement>(null);

    const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
    const [downloadFormat, setDownloadFormat] = useState<'pdf' | 'excel'>('pdf');
    const [downloadViewType, setDownloadViewType] = useState<'agency' | 'client'>('client');
    const downloadMenuRef = useRef<HTMLDivElement>(null);

    // Approval tooltip
    const [showApprovalTooltip, setShowApprovalTooltip] = useState(false);

    useEffect(() => {
        if (!moreMenuOpen && !sendMenuOpen && !downloadMenuOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
                setMoreMenuOpen(false);
            }
            if (sendMenuRef.current && !sendMenuRef.current.contains(e.target as Node)) {
                setSendMenuOpen(false);
            }
            if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target as Node)) {
                setDownloadMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [downloadMenuOpen, moreMenuOpen, sendMenuOpen]);

    const handleSendLinkClick = (viewType: 'agency' | 'client') => {
        setSendMenuOpen(false);
        onSendLink(viewType);
    };

    const handleDownloadConfirm = () => {
        if (onDownload) {
            onDownload(downloadFormat, downloadViewType);
        }
        setDownloadMenuOpen(false);
    };

    const pendingApprovalState = useRef(allowClientApproval);

    useEffect(() => {
        pendingApprovalState.current = allowClientApproval;
    }, [allowClientApproval]);

    const handleApprovalChange = (checked: boolean) => {
        if (pendingApprovalState.current === checked) return;
        if (checked && !accessCode.trim()) {
            showToast('warning', 'Ingresa un código de acceso antes de activar la aprobación del cliente');
            return;
        }
        pendingApprovalState.current = checked;
        onAllowClientApprovalChange(checked);
        showToast('info', checked ? 'Aprobación del cliente activada' : 'Aprobación del cliente desactivada');
    };

    return (
        <div className="quote-topbar px-2">
            <div className="topbar-left">
                {!readOnly && (
                    <SelectLevel1
                        className="topbar-currency-select"
                        value={currency}
                        onChange={(value) => onCurrencyChange(value as 'GTQ' | 'USD')}
                        options={[
                            { value: 'GTQ', label: 'Quetzales (Q)', mobileLabel: 'Q' },
                            { value: 'USD', label: 'Dólares ($)', mobileLabel: '$' },
                        ]}
                    />
                )}
                {!readOnly && currency === 'USD' && (
                    <div className="topbar-exchange-rate">
                        <span className="topbar-exchange-rate__label">TC</span>
                        <NumericInput
                            className="topbar-exchange-rate__input"
                            placeholder="7.80"
                            value={exchangeRate || 0}
                            onChange={(val) => onExchangeRateChange(val)}
                            precision={2}
                            spellCheck={false}
                            autoComplete="off"
                        />
                    </div>
                )}
                {!readOnly && (
                    <div className="topbar-access-code">
                        <div className="topbar-access-code__icon-wrapper">
                            <Lock size={14} className="topbar-access-code__icon" />
                        </div>
                        <input
                            type="text"
                            className="topbar-access-code__input"
                            placeholder={allowClientApproval ? 'Código de acceso obligatorio' : 'Código de acceso'}
                            value={accessCode}
                            onChange={(e) => onAccessCodeChange(e.target.value.toUpperCase())}
                            maxLength={8}
                            aria-required={allowClientApproval}
                            spellCheck={false}
                            autoComplete="off"
                        />
                    </div>
                )}
                {!readOnly && (
                    <div 
                        className="topbar-approval-switch relative"
                        onMouseEnter={() => setShowApprovalTooltip(true)}
                        onMouseLeave={() => setShowApprovalTooltip(false)}
                    >
                        <Switch
                            checked={allowClientApproval}
                            onChange={handleApprovalChange}
                            label="Aprobación del cliente"
                        />
                        <AnimatePresence>
                            {showApprovalTooltip && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                    transition={{ duration: 0.15, ease: "easeOut" }}
                                    className="topbar-approval-tooltip"
                                >
                                    Permite que el cliente apruebe o rechace la cotización desde el link
                                    <div className="topbar-approval-tooltip-arrow" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}
                {readOnly && (
                    <div className="topbar-info-capsule">
                        {status && (
                            <>
                                <QuoteStatusBadge status={status} className="topbar-status-badge--embedded" onStatusChange={onStatusChange} />
                                <div className="topbar-capsule-separator" />
                            </>
                        )}
                        {typeof uniqueViewers === 'number' && (
                            <>
                                <div className="topbar-viewers" title={`${uniqueViewers} visitante${uniqueViewers !== 1 ? 's' : ''} único${uniqueViewers !== 1 ? 's' : ''}`}>
                                    <Eye size={14} className="topbar-viewers__icon" />
                                    <span className="topbar-viewers__count">{uniqueViewers}</span>
                                </div>
                                <div className="topbar-capsule-separator" />
                            </>
                        )}
                        <span className="topbar-currency-label">
                            {currency === 'GTQ' ? 'Quetzales (Q)' : `Dólares ($) • TC ${exchangeRate.toFixed(2)}`}
                        </span>
                        {accessCode && (
                            <>
                                <div className="topbar-capsule-separator" />
                                <div className="topbar-access-code--readonly-content">
                                    <div className="topbar-access-code__icon-wrapper">
                                        <Lock size={14} className="topbar-access-code__icon" />
                                    </div>
                                    <span className="topbar-access-code__value">{accessCode}</span>
                                    <button
                                        type="button"
                                        className="topbar-access-code__copy"
                                        onClick={() => {
                                            navigator.clipboard.writeText(accessCode);
                                            showToast('success', 'Código copiado');
                                        }}
                                        title="Copiar contraseña"
                                    >
                                        <Copy size={13} />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className="topbar-right">
                <div className="topbar-actions">
                    {readOnly && quoteId && (
                        <button
                            className="icon-button icon-button--with-label"
                            onClick={() => router.push(`/dashboard/quotes/${quoteId}/edit`)}
                            title="Editar cotización"
                        >
                            <Pencil />
                            <span>Editar</span>
                        </button>
                    )}

                    {readOnly && (
                        <div className="topbar-download-menu" ref={downloadMenuRef}>
                            <button
                                type="button"
                                className="icon-button icon-button--with-label"
                                onClick={() => setDownloadMenuOpen((prev) => !prev)}
                                title="Descargar"
                            >
                                <Download size={20} />
                                <span>Descargar</span>
                            </button>
                            {downloadMenuOpen && (
                                <div className="topbar-download-menu__dropdown">
                                    <div className="topbar-download-menu__section">
                                        <span className="topbar-download-menu__section-label">Formato</span>
                                        <div className="topbar-download-menu__row">
                                            <button
                                                type="button"
                                                className={`topbar-download-menu__option${downloadFormat === 'pdf' ? ' topbar-download-menu__option--active' : ''}`}
                                                onClick={() => setDownloadFormat('pdf')}
                                            >
                                                PDF
                                            </button>
                                            <button
                                                type="button"
                                                className={`topbar-download-menu__option${downloadFormat === 'excel' ? ' topbar-download-menu__option--active' : ''}`}
                                                onClick={() => setDownloadFormat('excel')}
                                            >
                                                Excel
                                            </button>
                                        </div>
                                    </div>
                                    {hasAgencyCommission && (
                                        <div className="topbar-download-menu__section">
                                            <span className="topbar-download-menu__section-label">Versión</span>
                                            <button
                                                type="button"
                                                className={`topbar-send-link__option${downloadViewType === 'agency' ? ' topbar-send-link__option--selected' : ''}`}
                                                onClick={() => setDownloadViewType('agency')}
                                            >
                                                <span className="topbar-send-link__option-label">Para Agencia</span>
                                                <span className="topbar-send-link__option-hint">Incluye comisión</span>
                                            </button>
                                            <button
                                                type="button"
                                                className={`topbar-send-link__option${downloadViewType === 'client' ? ' topbar-send-link__option--selected' : ''}`}
                                                onClick={() => setDownloadViewType('client')}
                                            >
                                                <span className="topbar-send-link__option-label">Para Cliente</span>
                                                <span className="topbar-send-link__option-hint">Sin comisión visible</span>
                                            </button>
                                        </div>
                                    )}
                                    <button
                                        type="button"
                                        className="topbar-download-menu__confirm"
                                        onClick={handleDownloadConfirm}
                                    >
                                        Descargar
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {readOnly && (
                        <>
                            {/* ── Primary: Enviar Link ── */}
                            <div className="topbar-send-link" ref={sendMenuRef}>
                                <button
                                    className="icon-button icon-button--with-label solid"
                                    onClick={() => {
                                        if (hasAgencyCommission) {
                                            setSendMenuOpen((prev) => !prev);
                                        } else {
                                            onSendLink('client');
                                        }
                                    }}
                                    title="Enviar cotización"
                                >
                                    <Link2 size={20} />
                                    <span>Enviar</span>
                                </button>
                                {sendMenuOpen && hasAgencyCommission && (
                                    <div className="topbar-send-link__dropdown">
                                        <button
                                            className="topbar-send-link__option"
                                            onClick={() => handleSendLinkClick('agency')}
                                        >
                                            <span className="topbar-send-link__option-label">Para Agencia</span>
                                            <span className="topbar-send-link__option-hint">Incluye comisión</span>
                                        </button>
                                        <button
                                            className="topbar-send-link__option topbar-send-link__option--highlight"
                                            onClick={() => handleSendLinkClick('client')}
                                        >
                                            <span className="topbar-send-link__option-label">Para Cliente</span>
                                            <span className="topbar-send-link__option-hint">Sin comisión visible</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {/* ── Save Draft (edit mode only) ── */}
                    {!readOnly && (
                        <button className="icon-button icon-button--with-label" onClick={onSaveDraft} title="Guardar">
                            <Save />
                            <span>Guardar</span>
                        </button>
                    )}

                    {/* ── More Menu ── */}
                    {readOnly && (
                        <div className="topbar-more-menu" ref={moreMenuRef}>
                            <button
                                className="icon-button"
                                onClick={() => setMoreMenuOpen((prev) => !prev)}
                                title="Más acciones"
                            >
                                <MoreVertical />
                            </button>
                            {moreMenuOpen && (
                                <div className="topbar-more-menu__dropdown">
                                    {onDuplicate && (
                                        <button
                                            className="topbar-more-menu__item"
                                            onClick={() => {
                                                setMoreMenuOpen(false);
                                                onDuplicate();
                                            }}
                                        >
                                            <Copy size={16} />
                                            Duplicar
                                        </button>
                                    )}
                                    {onSaveAsTemplate && (
                                        <button
                                            className="topbar-more-menu__item"
                                            onClick={() => {
                                                setMoreMenuOpen(false);
                                                onSaveAsTemplate();
                                            }}
                                        >
                                            <BookmarkPlus size={16} />
                                            Crear Template
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            className="topbar-more-menu__item topbar-more-menu__item--danger"
                                            onClick={() => {
                                                setMoreMenuOpen(false);
                                                onDelete();
                                            }}
                                        >
                                            <Trash2 size={16} />
                                            Eliminar
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
