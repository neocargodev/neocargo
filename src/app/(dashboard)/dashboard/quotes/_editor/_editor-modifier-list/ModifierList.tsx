import { ChevronDown, Minus, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { NumericInput } from '@/components/ui/input/NumericInput';

import { expandCollapseVariants } from '../QuoteEditorScreen.animations';
import type { ModifierListProps, QuoteModifier } from './ModifierList.types';
import './ModifierList.styles.css';

const getStepValue = (item: QuoteModifier) => (item.type === 'percentage' ? 1 : 100);

export function ModifierList({
    title,
    baseLabel,
    baseAmount,
    itemNamePlaceholder,
    deleteItemTitle,
    currencySymbol,
    readOnly = false,
    isExpanded,
    items,
    presets,
    onToggleExpanded,
    onUpdateItem,
    onRemoveItem,
    onAddItem,
    resolveAmount,
    formatAmount,
}: ModifierListProps) {
    const missingPresets = presets?.filter(
        preset => !items.some(item => item.name.toLowerCase().trim() === preset.name.toLowerCase().trim())
    ) ?? [];
    // In readOnly mode, if there are no items, don't render anything
    if (readOnly && items.length === 0) return null;

    return (
        <div className="quote-card tax-widget">
            <div className="tax-widget-header group" onClick={onToggleExpanded}>
                <div>
                    <h3 className="tax-title">{title}</h3>
                    <p className="tax-base-amount">{baseLabel}: {formatAmount(baseAmount)}</p>
                </div>
                <div className="tax-toggle">
                    <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                        <ChevronDown size={20} />
                    </motion.div>
                </div>
            </div>

            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div className="tax-list" variants={expandCollapseVariants} initial="hidden" animate="visible" exit="hidden">
                        {items.map((item) => {
                            const amount = resolveAmount(item);
                            const stepValue = getStepValue(item);

                            return (
                                <div key={item.id} className={`tax-item-card group${readOnly ? ' tax-item-card--readonly' : ''}`}>
                                    <div className="tax-item-top">
                                        <div className="tax-item-content">
                                            {readOnly ? (
                                                <div className="tax-readonly-layout">
                                                    <span className="tax-name-readonly">{item.name || title}</span>
                                                    <div className="tax-readonly-bottom">
                                                        <span className="tax-read-only-value">
                                                            {item.type === 'percentage' ? `${new Intl.NumberFormat('es-GT').format(item.value)}%` : formatAmount(item.value)}
                                                        </span>
                                                        <span className="tax-equivalent-readonly">{formatAmount(amount)}</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <textarea
                                                        rows={1}
                                                        placeholder={itemNamePlaceholder}
                                                        className="tax-name-input"
                                                        value={item.name || ''}
                                                        onChange={(event) => {
                                                            event.target.style.height = 'auto';
                                                            event.target.style.height = `${event.target.scrollHeight}px`;
                                                            onUpdateItem(item.id, { name: event.target.value });
                                                        }}
                                                    />
                                                    <div className="tax-input-group">
                                                        <button
                                                            title={item.type === 'fixed' ? 'Cambiar a porcentaje' : 'Cambiar a cantidad'}
                                                            className={`tax-symbol-toggle tax-symbol-toggle--${item.type}`}
                                                            onClick={() => onUpdateItem(item.id, { type: item.type === 'fixed' ? 'percentage' : 'fixed' })}
                                                        >
                                                            {item.type === 'fixed' ? currencySymbol : '%'}
                                                        </button>
                                                        <div className={`tax-value-wrapper ${item.type === 'fixed' ? 'is-fixed' : 'is-percentage'}`}>
                                                            {item.type === 'fixed' && <span className="tax-value-symbol prefix">{currencySymbol}</span>}
                                                            <NumericInput
                                                                className="tax-value-input"
                                                                value={item.value}
                                                                onChange={(val) => onUpdateItem(item.id, { value: val })}
                                                                placeholder="0"
                                                                precision={item.type === 'percentage' ? 2 : 2}
                                                            />
                                                            {item.type === 'percentage' && <span className="tax-value-symbol suffix">%</span>}
                                                        </div>
                                                    </div>
                                                    <div className={`tax-equivalent is-${item.type}`}>{formatAmount(amount)}</div>
                                                </>
                                            )}
                                        </div>

                                        {!readOnly && (
                                            <div className="tax-item-actions">
                                                <IconButton
                                                    icon={Trash2}
                                                    variant="danger"
                                                    title={deleteItemTitle}
                                                    onClick={() => onRemoveItem(item.id)}
                                                    className="tax-delete-btn"
                                                />

                                                <div className="tax-steppers">
                                                    <button
                                                        className="tax-stepper-btn"
                                                        onClick={() => onUpdateItem(item.id, { value: Math.max(0, item.value - stepValue) })}
                                                    >
                                                        <Minus size={16} />
                                                    </button>
                                                    <button className="tax-stepper-btn" onClick={() => onUpdateItem(item.id, { value: item.value + stepValue })}>
                                                        <Plus size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {!readOnly && (
                            <div className="tax-add-container">
                                {missingPresets.length > 0 && (
                                    <div className="tax-presets">
                                        {missingPresets.map((preset) => (
                                            <button
                                                key={preset.name}
                                                className="tax-preset-chip"
                                                onClick={() => onAddItem(preset)}
                                            >
                                                <Plus size={14} />
                                                <span>{preset.name} {preset.type === 'percentage' ? `${preset.value}%` : ''}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                <button className="tax-add-btn" onClick={() => onAddItem()}>
                                    <Plus size={20} />
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
