'use client';

import { useState } from 'react';
import {
    ArrowLeft,
    Save,
    Check,
    Clapperboard,
    Palette,
    Settings,
    FileText,
    Camera,
    Music,
    Award,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { PageTransition } from '@/components/ui/page-transition';
import { ModifierList } from '@/app/(dashboard)/dashboard/quotes/_editor/_editor-modifier-list/ModifierList';
import { EditorSections } from '@/app/(dashboard)/dashboard/quotes/_editor/_editor-sections/EditorSections';
import { EditorFooter } from '@/app/(dashboard)/dashboard/quotes/_editor/_editor-footer/EditorFooter';
import { cn } from '@/lib/utils/cn';
import { calculateTaxAmount, isAgencyCommissionTax } from '@/lib/utils/financials';

import { useTemplateEditorLogic } from './TemplateEditorScreen.logic';

// Import shared quote editor styles for .quote-layout, .quote-card, .layout-right, etc.
import '@/app/(dashboard)/dashboard/quotes/_editor/QuoteEditorScreen.styles.css';
import '@/features/templates/components/save-as-template-modal/SaveAsTemplateModal.styles.css';
import './TemplateEditorScreen.styles.css';

// Reuse the same icon set from templates
const TEMPLATE_ICONS = [
    { id: 'production', icon: Clapperboard, color: 'blue', label: 'Producción' },
    { id: 'creative', icon: Palette, color: 'violet', label: 'Creativo' },
    { id: 'tech', icon: Settings, color: 'emerald', label: 'Técnico' },
    { id: 'admin', icon: FileText, color: 'amber', label: 'Admin' },
    { id: 'video', icon: Camera, color: 'rose', label: 'Video' },
    { id: 'audio', icon: Music, color: 'blue', label: 'Audio' },
    { id: 'special', icon: Award, color: 'violet', label: 'Especial' },
];

interface TemplateEditorScreenProps {
    templateId?: string;
}

export function TemplateEditorScreen({ templateId }: TemplateEditorScreenProps) {
    const router = useRouter();
    const {
        meta,
        updateMeta,
        form,
        store,
        financials,
        isLoading,
        isSaving,
        isEditing,
        handleSave,
        formatAmount,
    } = useTemplateEditorLogic(templateId);

    const [isExtrasExpanded, setIsExtrasExpanded] = useState(true);
    const [isTaxesExpanded, setIsTaxesExpanded] = useState(true);

    const { subtotal, preTaxTotal, taxableBase, grandTotal, agencyCommissionTotal } = financials;
    const hasAgencyCommission = form.taxes.some((tax) => isAgencyCommissionTax(tax));
    const taxesBaseLabel = hasAgencyCommission ? 'Base imponible' : preTaxTotal !== subtotal ? 'Base de calculo' : 'Subtotal';
    const taxesBaseAmount = hasAgencyCommission ? taxableBase : preTaxTotal;

    const grandTotalParts = (() => {
        const locale = 'es-GT';
        const parts = new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: 'GTQ',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).formatToParts(grandTotal);

        const symbol = parts.find((p) => p.type === 'currency')?.value ?? 'Q';
        const integer = parts
            .filter((p) => p.type === 'integer' || p.type === 'group')
            .map((p) => p.value)
            .join('');
        const decimalSeparator = parts.find((p) => p.type === 'decimal')?.value ?? '.';
        const fraction = parts.find((p) => p.type === 'fraction')?.value ?? '00';

        return { symbol, integer, decimalSeparator, fraction };
    })();

    if (isLoading) {
        return (
            <PageTransition>
                <div className="template-editor-screen">
                    <main className="template-editor-main">
                        <div className="template-editor-loading">Cargando template...</div>
                    </main>
                </div>
            </PageTransition>
        );
    }

    // Dummy options/callbacks for EditorSections props we don't use in template mode
    const noop = () => { };
    const noopAsync = async () => { };
    const emptyOptions = { brands: [], agencies: [], contacts: [] };

    return (
        <PageTransition>
            <div className="template-editor-screen">
                <main className="template-editor-main">
                    <section className="template-editor-content-wrap">
                        {/* ── Topbar ── */}
                        <div className="template-topbar">
                            <button
                                className="template-topbar__back"
                                onClick={() => router.push('/templates')}
                                title="Volver a templates"
                            >
                                <ArrowLeft size={20} />
                            </button>
                            <h2 className="template-topbar__title">
                                {isEditing ? 'Editar Template' : 'Nuevo Template'}
                            </h2>
                            <button
                                className="template-topbar__save"
                                onClick={handleSave}
                                disabled={isSaving}
                            >
                                <Save size={18} />
                                {isSaving ? 'Guardando...' : 'Guardar Template'}
                            </button>
                        </div>

                        <div className="quote-layout">
                            <div>
                                {/* ── Template Metadata Card ── */}
                                <div className="quote-card">
                                    <div className="template-meta-form">
                                        <div className="template-meta-field">
                                            <label className="form-label">Icono</label>
                                            <div className="save-template-modal__icon-grid">
                                                {TEMPLATE_ICONS.map((item) => {
                                                    const Icon = item.icon;
                                                    const isSelected = meta.icon === item.id;
                                                    return (
                                                        <button
                                                            key={item.id}
                                                            type="button"
                                                            className={cn(
                                                                'stm-icon-option',
                                                                `stm-icon-option--${item.color}`,
                                                                isSelected && 'is-selected'
                                                            )}
                                                            onClick={() => {
                                                                updateMeta('icon', item.id);
                                                                updateMeta('color', item.color);
                                                            }}
                                                            title={item.label}
                                                        >
                                                            <Icon size={20} />
                                                            {isSelected && (
                                                                <div className="stm-icon-option__check">
                                                                    <Check size={10} strokeWidth={3} />
                                                                </div>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div className="template-meta-field">
                                            <label className="form-label">Nombre del template</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Ej: Comercial TV 30 seg"
                                                value={meta.name}
                                                onChange={(e) => updateMeta('name', e.target.value)}
                                                maxLength={80}
                                                autoFocus
                                            />
                                        </div>
                                        <div className="template-meta-field">
                                            <label className="form-label">
                                                Descripción corta{' '}
                                                <span className="template-meta-optional">(opcional)</span>
                                            </label>
                                            <textarea
                                                className="form-textarea"
                                                placeholder="Escribe qué incluye este template..."
                                                value={meta.description}
                                                onChange={(e) => updateMeta('description', e.target.value)}
                                                maxLength={200}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* ── Sections (reuse from QuoteEditor) ── */}
                                <EditorSections
                                    readOnly={false}
                                    hideHeaderCard
                                    projectName=""
                                    description=""
                                    sections={form.sections}
                                    options={emptyOptions}
                                    isLoadingEntities={false}
                                    currencySymbol="Q"
                                    formatAmount={formatAmount}
                                    onSelectBrand={noop}
                                    onSelectAgency={noop}
                                    onSelectContact={noop}
                                    onCreateBrand={noopAsync}
                                    onCreateAgency={noopAsync}
                                    onCreateContact={noopAsync}
                                    onProjectNameChange={noop}
                                    onDescriptionChange={noop}
                                    onAddSection={store.addSection}
                                    onDuplicateSection={store.duplicateSection}
                                    onRemoveSection={store.removeSection}
                                    onUpdateSectionName={(sectionId, value) => store.updateSection(sectionId, { name: value })}
                                    onUpdateSectionMode={(sectionId, mode) => store.updateSection(sectionId, { mode })}
                                    onAddItem={store.addItem}
                                    onRemoveItem={store.removeItem}
                                    onUpdateItemName={(sectionId, itemId, value) => store.updateItem(sectionId, itemId, { name: value })}
                                    onUpdateItemQty={(sectionId, itemId, value) => store.updateItem(sectionId, itemId, { qty: value })}
                                    onUpdateItemPrice={(sectionId, itemId, value) => store.updateItem(sectionId, itemId, { price: value })}
                                    onUpdateItemUnit={(sectionId, itemId, value) => store.updateItem(sectionId, itemId, { unit: value })}
                                    onUpdateGlobalPrice={(sectionId, value) => store.updateSection(sectionId, { globalPrice: value })}
                                />

                                <EditorFooter
                                    terms={form.terms}
                                    readOnly={false}
                                    onTermsChange={(value) => store.updateForm('terms', value)}
                                />
                            </div>

                            <div className="layout-right">
                                <div className="quote-card black">
                                    <div className="summary-row">
                                        <span className="summary-label">Subtotal</span>
                                        <span className="summary-value">{formatAmount(subtotal)}</span>
                                    </div>
                                    {hasAgencyCommission && (
                                        <>
                                            <div className="summary-row summary-row-compact">
                                                <span className="summary-label">Comisión de agencia</span>
                                                <span className="summary-value summary-value-accent">{formatAmount(agencyCommissionTotal)}</span>
                                            </div>
                                            <div className="summary-row summary-row-highlight">
                                                <div>
                                                    <span className="summary-label">Base imponible</span>
                                                    <p className="summary-note">IVA y timbre se calculan sobre esta base.</p>
                                                </div>
                                                <span className="summary-value summary-value-strong">{formatAmount(taxableBase)}</span>
                                            </div>
                                        </>
                                    )}
                                    <div className="summary-spacer"></div>
                                    <div className="summary-row">
                                        <span className="total-estimado-label">Total Estimado</span>
                                        <span className="iva-badge">+IVA</span>
                                    </div>
                                    <div className="grand-total">
                                        <span className="integer">{grandTotalParts.symbol}{grandTotalParts.integer}</span>
                                        <span className="cents">{grandTotalParts.decimalSeparator}{grandTotalParts.fraction}</span>
                                    </div>
                                </div>

                                <ModifierList
                                    title="Ajustes"
                                    baseLabel="Subtotal"
                                    baseAmount={financials.extrasTotal}
                                    itemNamePlaceholder="Nombre del ajuste..."
                                    deleteItemTitle="Eliminar ajuste"
                                    currencySymbol="Q"
                                    readOnly={false}
                                    isExpanded={isExtrasExpanded}
                                    items={form.extras}
                                    onToggleExpanded={() => setIsExtrasExpanded((c) => !c)}
                                    onUpdateItem={(itemId, updates) => store.updateExtra(itemId, updates)}
                                    onRemoveItem={store.removeExtra}
                                    onAddItem={store.addExtra}
                                    resolveAmount={(item) => item.type === 'fixed' ? item.value : subtotal * (item.value / 100)}
                                    formatAmount={formatAmount}
                                />

                                <ModifierList
                                    title="Impuestos"
                                    baseLabel={taxesBaseLabel}
                                    baseAmount={taxesBaseAmount}
                                    itemNamePlaceholder="Nombre del impuesto..."
                                    deleteItemTitle="Eliminar impuesto"
                                    currencySymbol="Q"
                                    readOnly={false}
                                    isExpanded={isTaxesExpanded}
                                    items={form.taxes}
                                    onToggleExpanded={() => setIsTaxesExpanded((c) => !c)}
                                    onUpdateItem={(itemId, updates) => store.updateTax(itemId, updates)}
                                    onRemoveItem={store.removeTax}
                                    onAddItem={store.addTax}
                                    resolveAmount={(item) => calculateTaxAmount(item, preTaxTotal, taxableBase)}
                                    formatAmount={formatAmount}
                                />
                            </div>
                        </div>
                    </section>
                </main>
            </div>
        </PageTransition>
    );
}
