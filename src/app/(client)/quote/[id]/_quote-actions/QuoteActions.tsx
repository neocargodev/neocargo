'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, useSpring, useTransform, AnimatePresence } from 'motion/react';
import { Eye, X } from 'lucide-react';
import { SpotlightCard } from '@/components/ui/spotlight-card/SpotlightCard';
import { scrollFadeUp, totalSpringConfig } from '../_client-quote/ClientQuoteScreen.animations';
import { useQuoteActions } from './QuoteActions.logic';
import { ExportButtons } from './ExportButtons';
import type { QuoteActionsProps, MagneticButtonProps } from './QuoteActions.types';
import type { ClientQuoteAdjustment } from '@/features/quotes/quotes.types';
import { DEFAULT_EXCHANGE_RATE } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { calculateExtrasTotal, calculateTaxAmount, calculateTaxSummary, isAgencyCommissionTax } from '@/lib/utils/financials';
import './QuoteActions.styles.css';

/** Format an amount with the correct currency symbol (Q for GTQ, $ for USD) */
const formatAmount = (amount: number, currency: 'GTQ' | 'USD') =>
    formatCurrency(amount, currency);

/* ── Animated Total ── */
const AnimatedTotal = ({ value, currency }: { value: number; currency: 'GTQ' | 'USD' }) => {
    const spring = useSpring(0, totalSpringConfig);
    const display = useTransform(spring, (current) => formatAmount(current, currency));
    useEffect(() => { spring.set(value); }, [spring, value]);
    return <motion.span>{display}</motion.span>;
};

/* ── Magnetic Button ── */
const MagneticButton = ({ children, className, onClick, disabled }: MagneticButtonProps) => {
    const ref = useRef<HTMLButtonElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouse = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (!ref.current) return;
        const { clientX, clientY } = e;
        const { height, width, left, top } = ref.current.getBoundingClientRect();
        const middleX = clientX - (left + width / 2);
        const middleY = clientY - (top + height / 2);
        setPosition({ x: middleX * 0.15, y: middleY * 0.15 });
    };

    const reset = () => setPosition({ x: 0, y: 0 });

    return (
        <motion.button
            ref={ref}
            className={`cq-magnetic-btn ${className}`}
            onClick={onClick}
            disabled={disabled}
            onMouseMove={handleMouse}
            onMouseLeave={reset}
            animate={{ x: position.x, y: position.y }}
            transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            <span className="cq-magnetic-btn__inner">{children}</span>
        </motion.button>
    );
};



export const QuoteActions = ({
    quoteId,
    quote,
    subtotal,
    total,
    currency,
    exchangeRate,
    extras,
    taxes,
    status,
    allowClientApproval = false,
    showAgencyCommission = false,
}: QuoteActionsProps) => {
    const { responding, responded, responseAction, handleRespond } = useQuoteActions(quoteId, status);
    const [showLightbox, setShowLightbox] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const normalizedExchangeRate = Number(exchangeRate);
    const effectiveExchangeRate = Number.isFinite(normalizedExchangeRate) && normalizedExchangeRate > 0
        ? normalizedExchangeRate
        : DEFAULT_EXCHANGE_RATE;
    const targetQuoteId = quote.id || quoteId;
    const extrasTotal = calculateExtrasTotal(subtotal, extras);
    const preTaxTotal = subtotal + extrasTotal;
    const { taxableBase } = calculateTaxSummary(preTaxTotal, taxes);
    const commissionTaxes = taxes.filter((tax) => isAgencyCommissionTax(tax));
    const visibleTaxes = showAgencyCommission ? taxes : taxes.filter((tax) => !isAgencyCommissionTax(tax));
    const regularTaxes = visibleTaxes.filter((tax) => !isAgencyCommissionTax(tax));
    const hasAgencyCommission = commissionTaxes.length > 0;
    const isClientCommissionView = hasAgencyCommission && !showAgencyCommission;
    const displayedSubtotal = isClientCommissionView ? taxableBase : subtotal;
    const displayedExtras = isClientCommissionView ? [] : extras;
    const displayedCommissionTaxes = showAgencyCommission ? commissionTaxes : [];

    return (
        <>
            {/* ── Summary & Totals ── */}
            <motion.div
                initial="offscreen"
                whileInView="onscreen"
                viewport={{ once: true, amount: 0.15, margin: '0px 0px -50px 0px' }}
                variants={scrollFadeUp}
                className="cq-summary"
            >
                <SpotlightCard className="cq-summary__card">
                    <div className="cq-summary__grid">
                        <div className="cq-summary__breakdown">
                            <h3 className="cq-summary__title">Desglose de inversión</h3>

                            <div className="cq-summary__row cq-summary__row--subtotal">
                                <span className="cq-summary__label">Subtotal</span>
                                <span className="cq-summary__value cq-summary__value--subtotal">{formatAmount(displayedSubtotal, currency)}</span>
                            </div>

                            {displayedExtras.map((extra: ClientQuoteAdjustment, idx: number) => {
                                const amount = extra.type === 'fixed'
                                    ? extra.value
                                    : subtotal * (extra.value / 100);
                                return (
                                    <div key={extra.id || idx} className="cq-summary__row">
                                        <span className="cq-summary__label">{extra.name}</span>
                                        <span className={`cq-summary__value ${amount < 0 ? 'text-rose-500' : ''}`}>
                                            {amount < 0 ? '' : '+'}{formatAmount(Math.abs(amount), currency)}
                                        </span>
                                    </div>
                                );
                            })}

                            {displayedCommissionTaxes.map((tax: ClientQuoteAdjustment, idx: number) => {
                                const amount = calculateTaxAmount(tax, preTaxTotal, taxableBase);
                                return (
                                    <div key={tax.id || idx} className="cq-summary__row cq-summary__row--commission">
                                        <span className="cq-summary__label">
                                            {tax.name} {tax.type === 'percentage' ? `(${tax.value}%)` : ''}
                                        </span>
                                        <span className="cq-summary__value">
                                            {formatAmount(amount, currency)}
                                        </span>
                                    </div>
                                );
                            })}

                            {hasAgencyCommission && showAgencyCommission && (
                                <div className="cq-summary__row cq-summary__row--base">
                                    <span className="cq-summary__label cq-summary__label--base">Base imponible</span>
                                    <span className="cq-summary__value cq-summary__value--base">{formatAmount(taxableBase, currency)}</span>
                                </div>
                            )}

                            {regularTaxes.map((tax: ClientQuoteAdjustment, idx: number) => {
                                const amount = calculateTaxAmount(tax, preTaxTotal, taxableBase);
                                return (
                                    <div key={tax.id || idx} className="cq-summary__row">
                                        <span className="cq-summary__label">
                                            {tax.name} {tax.type === 'percentage' ? `(${tax.value}%)` : ''}
                                        </span>
                                        <span className="cq-summary__value">
                                            {formatAmount(amount, currency)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="cq-summary__total-block">
                            <span className="cq-summary__total-label">Total general</span>
                            <div className="cq-summary__total-amount">
                                <AnimatedTotal value={total} currency={currency} />
                            </div>
                            {currency === 'USD' && (
                                <p className="cq-summary__total-equiv">
                                    ≈ {formatAmount(total * effectiveExchangeRate, 'GTQ')} GTQ
                                </p>
                            )}
                        </div>
                    </div>
                </SpotlightCard>
                <ExportButtons quote={quote} showAgencyCommission={showAgencyCommission} />

                {quote.delivery_photo_url && (
                    <div className="cq-delivery-photo-section">
                        <h3 className="cq-delivery-photo-title">Comprobante de Entrega</h3>
                        <div 
                            className="cq-delivery-photo-card" 
                            onClick={() => setShowLightbox(true)}
                            style={{ cursor: 'pointer' }}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                                src={`/api/quotes/${targetQuoteId}/delivery-photo?k=${encodeURIComponent(quote.delivery_photo_url)}`} 
                                alt="Comprobante de entrega" 
                                className="cq-delivery-photo-img" 
                            />
                            <div className="cq-delivery-photo-overlay">
                                <Eye size={20} />
                                <span>Ver en pantalla completa</span>
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>

            {showLightbox && mounted && createPortal(
                <div 
                    className="cq-delivery-photo-lightbox"
                    onClick={() => setShowLightbox(false)}
                >
                    <button 
                        className="cq-delivery-photo-lightbox-close"
                        onClick={() => setShowLightbox(false)}
                        title="Cerrar"
                    >
                        <X size={18} />
                    </button>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                        src={`/api/quotes/${targetQuoteId}/delivery-photo?k=${encodeURIComponent(quote.delivery_photo_url!)}`} 
                        alt="Comprobante a pantalla completa" 
                        className="cq-delivery-photo-lightbox-img" 
                        onClick={(e) => e.stopPropagation()} 
                    />
                </div>,
                document.body
            )}

            {/* ── Footer / Decision ── */}
            {allowClientApproval && (
            <motion.footer
                initial="offscreen"
                whileInView="onscreen"
                viewport={{ once: true, amount: 0.15, margin: '0px 0px -50px 0px' }}
                variants={scrollFadeUp}
                className="cq-footer"
            >
                <AnimatePresence mode="wait">
                    {responded ? (
                        <motion.div
                            key="response-result"
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -20 }}
                            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                            className="w-full"
                        >
                            <SpotlightCard className="cq-decision">
                                {(responseAction === 'accepted' || status === 'accepted') ? (
                                    <>
                                        <div className="cq-decision__status-icon cq-decision__status-icon--accepted">✓</div>
                                        <h2 className="cq-decision__title">¡Excelente decisión!</h2>
                                        <p className="cq-decision__desc">
                                            Tu cotización ha sido aprobada. Nuestro equipo se pondrá en contacto contigo para iniciar el proyecto.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <div className="cq-decision__status-icon cq-decision__status-icon--rejected">✕</div>
                                        <h2 className="cq-decision__title">Cotización rechazada</h2>
                                        <p className="cq-decision__desc">
                                            Gracias por tu tiempo. Entendemos que quizá no era el momento adecuado.
                                        </p>
                                    </>
                                )}

                                <div className="cq-decision__divider" />

                                <button
                                    type="button"
                                    className="cq-btn cq-btn--ghost"
                                    onClick={() => window.location.href = `mailto:info@macestudios.com?subject=Solicitud de ajuste – Cotización&body=Hola, me gustaría solicitar un ajuste en mi cotización.`}
                                >
                                    Solicitar Ajuste
                                </button>
                                <p className="cq-decision__adjust-hint">
                                    ¿Cambio de planes? No hay problema. Cuéntanos qué necesitas ajustar y actualizaremos la propuesta de inmediato.
                                </p>
                            </SpotlightCard>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="actions-prompt"
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -20 }}
                            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                            className="w-full"
                        >
                            <SpotlightCard className="cq-decision">
                                <h2 className="cq-decision__title">¿Listo para avanzar?</h2>
                                <p className="cq-decision__desc">Tu aprobación inicia nuestro trabajo. Creemos algo extraordinario.</p>

                                <div className="cq-decision__actions">
                                    <MagneticButton
                                        className={`cq-btn cq-btn--primary transition-all duration-300 ${responding ? 'opacity-90 scale-[0.98]' : ''}`}
                                        onClick={() => handleRespond('accepted')}
                                        disabled={responding}
                                    >
                                        {responding ? (
                                            <div className="flex items-center gap-3">
                                                <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                                                <span>Procesando...</span>
                                            </div>
                                        ) : (
                                            <span>Aprobar e iniciar</span>
                                        )}
                                    </MagneticButton>
                                    <button
                                        type="button"
                                        className={`cq-btn cq-btn--ghost transition-opacity duration-300 ${responding ? 'opacity-40 cursor-not-allowed' : ''}`}
                                        onClick={() => handleRespond('rejected')}
                                        disabled={responding}
                                    >
                                        Rechazar por ahora
                                    </button>

                                </div>
                            </SpotlightCard>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.footer>
            )}
        </>
    );
};
