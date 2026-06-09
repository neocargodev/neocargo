'use client';

import { motion } from 'motion/react';
import { SpotlightCard } from '@/components/ui/spotlight-card/SpotlightCard';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { UNIT_OPTIONS } from '@/lib/constants';
import { scrollSectionAnim, scrollItemAnim } from '../_client-quote/ClientQuoteScreen.animations';
import type { QuoteBodyProps } from './QuoteBody.types';
import type { ClientQuoteItem, ClientQuoteSection } from '@/features/quotes/quotes.types';
import './QuoteBody.styles.css';

const formatAmount = (amount: number, currency: 'GTQ' | 'USD') =>
    formatCurrency(amount, currency);

/** Returns the human-readable unit label (plural-aware). */
const getUnitLabel = (qty: number, unit?: string): string => {
    const opt = UNIT_OPTIONS.find(u => u.value === unit);
    if (!opt) return unit || 'unidad';
    return qty === 1 ? opt.label : opt.labelPlural;
};

const ItemRow = ({ item, currency, showPrice = true }: { item: ClientQuoteItem; currency: 'GTQ' | 'USD'; showPrice?: boolean }) => (
    <motion.div variants={scrollItemAnim} className="cq-item">
        <div className="cq-item__info">
            <span className="cq-item__name">{item.name}</span>
            {showPrice && item.qty > 0 ? (
                <span className="cq-item__qty">
                    {item.qty} {getUnitLabel(item.qty, item.unit)} × {formatAmount(item.price, currency)}
                </span>
            ) : (
                item.qty > 1 && <span className="cq-item__qty">× {item.qty}</span>
            )}
        </div>
        {showPrice && (
            <div className="cq-item__price-block">
                <span className="cq-item__price">{formatAmount(item.qty * item.price, currency)}</span>
            </div>
        )}
    </motion.div>
);

const SectionBlock = ({ section, index, currency, hideAmounts = false }: { section: ClientQuoteSection; index: number; currency: 'GTQ' | 'USD'; hideAmounts?: boolean }) => (
    <motion.div
        variants={scrollSectionAnim}
        initial="offscreen"
        whileInView="onscreen"
        viewport={{ once: true, amount: 0.15, margin: '0px 0px -50px 0px' }}
        className="cq-section"
    >
        <div className="cq-section__grid">
            <div className="cq-section__meta">
                <div className="cq-section__sticky">
                    <span className="cq-section__index">{(index + 1).toString().padStart(2, '0')}</span>
                    <h3 className="cq-section__title">{section.name}</h3>
                </div>
            </div>
            {/* The noPadding prop prevents the card from indenting the item rows */}
            <SpotlightCard className="cq-section__items" noPadding>
                {section.items.map((item: ClientQuoteItem, i: number) => (
                    <ItemRow key={item.id || i} item={item} currency={currency} showPrice={!hideAmounts && section.mode !== 'global'} />
                ))}
                {section.mode === 'global' && !hideAmounts ? (
                    <motion.div variants={scrollItemAnim} className="cq-item cq-item--global">
                        <div className="cq-item__info">
                            <span className="cq-item__name">Subtotal</span>
                        </div>
                        <span className="cq-item__price">{formatAmount(section.globalPrice, currency)}</span>
                    </motion.div>
                ) : null}
            </SpotlightCard>
        </div>
    </motion.div>
);

export const QuoteBody = ({ sections, currency, hideAmounts = false }: QuoteBodyProps) => (
    <div className="cq-services">
        {sections.map((section: ClientQuoteSection, index: number) => (
            <SectionBlock key={section.id || index} section={section} index={index} currency={currency} hideAmounts={hideAmounts} />
        ))}
    </div>
);
