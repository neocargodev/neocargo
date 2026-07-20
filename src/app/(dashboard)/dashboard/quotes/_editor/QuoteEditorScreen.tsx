'use client';

import { useState, useEffect, useMemo } from 'react';

import { PageTransition } from '@/components/ui/page-transition';

import { ModifierList } from './_editor-modifier-list/ModifierList';
import { EditorSections } from './_editor-sections/EditorSections';
import { EditorFooter } from './_editor-footer/EditorFooter';

import { EditorTopbar } from './_editor-topbar/EditorTopbar';
import { ShareQuoteModal } from './_share-quote-modal/ShareQuoteModal';
import { SaveAsTemplateModal } from '@/features/templates/components/save-as-template-modal/SaveAsTemplateModal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { formatQuoteAmount, getCurrencySymbol, getGrandTotalParts, useQuoteEditorLogic } from './QuoteEditorScreen.logic';
import { DEFAULT_EXCHANGE_RATE } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { calculateTaxAmount, isAgencyCommissionTax } from '@/lib/utils/financials';
import { useTemplates } from '@/features/templates/useTemplates';
import { useQuoteActions } from '@/features/quotes/hooks/useQuoteActions';
import { useRouter } from 'next/navigation';
import './QuoteEditorScreen.styles.css';
import { DeliveryPhoto } from './_delivery-photo/DeliveryPhoto';

import type { QuoteEditorScreenProps } from './QuoteEditorScreen.types';

async function getUniqueViewers(qId: string): Promise<number | undefined> {
    try {
        const res = await fetch(`/api/quotes/${qId}/stats`);
        if (!res.ok) {
            return undefined;
        }

        const data = await res.json();
        return data.uniqueVisitors ?? 0;
    } catch {
        return undefined;
    }
}

export function QuoteEditorScreen({ quoteId, readOnly = false }: QuoteEditorScreenProps) {
    const router = useRouter();
    const {
        form,
        updateForm,
        addSection,
        duplicateSection,
        removeSection,
        updateSection,
        addItem,
        removeItem,
        updateItem,
        addExtra,
        removeExtra,
        updateExtra,
        addTax,
        removeTax,
        updateTax,
        financials,
        handleSaveDraft,
        handleSendQuote,
        handleDownload,
        options,
        isLoadingEntities,
        createBrand,
        createAgency,
        createContact,
    } = useQuoteEditorLogic(quoteId, readOnly);

    const [isExtrasExpanded, setIsExtrasExpanded] = useState(true);
    const [isTaxesExpanded, setIsTaxesExpanded] = useState(true);

    // Share Modal States
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [shareMessage, setShareMessage] = useState('');
    const [shareUrl, setShareUrl] = useState('');

    // Save as Template
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const { addTemplate } = useTemplates();

    // Actions
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const { duplicate, deleteQuote, updateStatus } = useQuoteActions();

    const handleSaveAsTemplate = async (name: string, description: string, icon: string, color: string) => {
        await addTemplate({
            name,
            description,
            data: {
                sections: form.sections,
                extras: form.extras,
                taxes: form.taxes,
                terms: form.terms,
                meta: { icon, color, categories: [], usageCount: 0 },
            },
        });
        setIsTemplateModalOpen(false);
    };

    // ── Agency Commission Helpers ──
    // Commission is added/removed via explicit user actions (not useEffect)
    // so it persists correctly across saves and reloads.
    const selectAgencyWithCommission = (agency: { id: string; name: string }) => {
        updateForm('agency', agency);
        const hasCommission = form.taxes.some((tax) => isAgencyCommissionTax(tax));
        if (!hasCommission) {
            updateForm('taxes', [...form.taxes, {
                id: crypto.randomUUID(),
                name: 'Comisión de agencia',
                type: 'percentage' as const,
                value: 15,
                isAgencyCommission: true,
            }]);
        }
    };

    const clearAgencyWithCommission = () => {
        updateForm('agency', null);
        const filtered = form.taxes.filter((tax) => !isAgencyCommissionTax(tax));
        if (filtered.length !== form.taxes.length) {
            updateForm('taxes', filtered);
        }
    };

    // ── Tax Presets (quick-add chips) ──
    const taxPresets = useMemo(() => {
        const presets: Array<{ name: string; type: 'percentage' | 'fixed'; value: number }> = [
            { name: 'IVA', type: 'percentage', value: 12 },
            { name: 'Timbre de Prensa', type: 'percentage', value: 0.5 },
        ];
        if (form.agency) {
            presets.push({ name: 'Comisión de agencia', type: 'percentage', value: 15 });
        }
        return presets;
    }, [form.agency]);

    // ── Unique Viewers ──
    const [uniqueViewers, setUniqueViewers] = useState<number | undefined>(undefined);

    useEffect(() => {
        if (!readOnly || !quoteId) {
            return;
        }

        let isActive = true;

        getUniqueViewers(quoteId).then((viewerCount) => {
            if (isActive && viewerCount !== undefined) {
                setUniqueViewers(viewerCount);
            }
        });

        return () => {
            isActive = false;
        };
    }, [readOnly, quoteId]);

    const onSendLinkClick = async (viewType: 'agency' | 'client') => {
        const result = await handleSendQuote(viewType);
        if (result.success && result.defaultMessage && result.quoteUrl) {
            setShareMessage(result.defaultMessage);
            setShareUrl(result.quoteUrl);
            setIsShareModalOpen(true);
        }
    };

    const { subtotal, preTaxTotal, taxableBase, grandTotal, agencyCommissionTotal, taxesTotal } = financials;
    const currencySymbol = getCurrencySymbol(form.currency);
    const grandTotalParts = getGrandTotalParts(grandTotal, form.currency);
    const formatAmount = (amount: number) => formatQuoteAmount(amount, form.currency);
    const isUSD = form.currency === 'USD';
    const exchangeRate = form.exchangeRate || DEFAULT_EXCHANGE_RATE;
    const hasAgencyCommission = form.taxes.some((tax) => isAgencyCommissionTax(tax));
    const taxesBaseLabel = 'Subtotal';
    const taxesBaseAmount = taxesTotal;

    return (
        <PageTransition>
            <div className={`quote-editor-screen${readOnly ? ' read-only' : ''}`}>
                <main className="quote-editor-main">
                    <section className="quote-editor-content-wrap">
                        <EditorTopbar
                            currency={form.currency}
                            exchangeRate={form.exchangeRate}
                            accessCode={form.accessCode}
                            allowClientApproval={form.allowClientApproval}
                            readOnly={readOnly}
                            status={form.status}
                            quoteId={quoteId}
                            publicUuid={form.public_uuid}
                            hasAgencyCommission={hasAgencyCommission}
                            uniqueViewers={uniqueViewers}
                            onCurrencyChange={(currency) => updateForm('currency', currency)}
                            onExchangeRateChange={(rate) => updateForm('exchangeRate', rate)}
                            onAccessCodeChange={(code) => updateForm('accessCode', code)}
                            onAllowClientApprovalChange={(value) => updateForm('allowClientApproval', value)}
                            onStatusChange={readOnly && quoteId ? async (newStatus) => {
                                await updateStatus(quoteId, newStatus);
                                updateForm('status', newStatus);
                            } : undefined}
                            onSaveDraft={handleSaveDraft}
                            onSendLink={onSendLinkClick}
                            onDownload={handleDownload}
                            onSaveAsTemplate={readOnly ? () => setIsTemplateModalOpen(true) : undefined}
                            onDuplicate={readOnly && quoteId ? async () => {
                                await duplicate(quoteId);
                                router.push('/dashboard/quotes');
                            } : undefined}
                            onDelete={readOnly && quoteId ? () => setShowDeleteConfirm(true) : undefined}
                        />

                        <div className="quote-layout">
                            <div>
                                <EditorSections
                                    readOnly={readOnly}
                                    projectName={form.projectName}
                                    description={form.description}
                                    shippingDate={form.shippingDate}
                                    deliveryDate={form.deliveryDate}
                                    shippingAddress={form.shippingAddress}
                                    sections={form.sections}
                                    options={options}
                                    selectedBrandId={form.brand?.id}
                                    selectedBrandName={form.brand?.name}
                                    selectedAgencyId={form.agency?.id}
                                    selectedAgencyName={form.agency?.name}
                                    selectedContactId={form.contact?.id}
                                    selectedContactName={form.contact?.name}
                                    isLoadingEntities={isLoadingEntities}
                                    currencySymbol={currencySymbol}
                                    formatAmount={formatAmount}
                                    onSelectBrand={(id, label) => updateForm('brand', { id, name: label })}
                                    onSelectAgency={(id, label) => {
                                        if (id === 'none') {
                                            clearAgencyWithCommission();
                                        } else if (!id) {
                                            updateForm('agency', null);
                                        } else {
                                            selectAgencyWithCommission({ id, name: label });
                                        }
                                    }}
                                    onSelectContact={(id, label) => updateForm('contact', { id, name: label })}
                                    onCreateBrand={async (name) => {
                                        const entity = await createBrand(name);
                                        if (entity) updateForm('brand', { id: entity.id, name: entity.name });
                                    }}
                                    onCreateAgency={async (name) => {
                                        const entity = await createAgency(name);
                                        if (entity) selectAgencyWithCommission(entity);
                                    }}
                                    onCreateContact={async (name) => {
                                        const entity = await createContact(name);
                                        if (entity) updateForm('contact', { id: entity.id, name: entity.name });
                                    }}
                                    onProjectNameChange={(value) => updateForm('projectName', value)}
                                    onDescriptionChange={(value) => updateForm('description', value)}
                                    onShippingDateChange={(value) => updateForm('shippingDate', value)}
                                    onDeliveryDateChange={(value) => updateForm('deliveryDate', value)}
                                    onShippingAddressChange={(value) => updateForm('shippingAddress', value)}
                                    onAddSection={addSection}
                                    onDuplicateSection={duplicateSection}
                                    onRemoveSection={removeSection}
                                    onUpdateSectionName={(sectionId, value) => updateSection(sectionId, { name: value })}
                                    onUpdateSectionMode={(sectionId, mode) => updateSection(sectionId, { mode })}
                                    onAddItem={addItem}
                                    onRemoveItem={removeItem}
                                    onUpdateItemName={(sectionId, itemId, value) => updateItem(sectionId, itemId, { name: value })}
                                    onUpdateItemQty={(sectionId, itemId, value) => updateItem(sectionId, itemId, { qty: value })}
                                    onUpdateItemPrice={(sectionId, itemId, value) => updateItem(sectionId, itemId, { price: value })}
                                    onUpdateItemUnit={(sectionId, itemId, value) => updateItem(sectionId, itemId, { unit: value })}
                                    onUpdateGlobalPrice={(sectionId, value) => updateSection(sectionId, { globalPrice: value })}
                                />

                                <EditorFooter
                                    terms={form.terms}
                                    readOnly={readOnly}
                                    onTermsChange={(value) => updateForm('terms', value)}
                                />


                            </div>

                            <div className="layout-right">
                                <div className="quote-card black">
                                    <div className="summary-row">
                                        <span className="summary-label">Subtotal</span>
                                        <div className="summary-col-right">
                                            <span className="summary-value">{formatAmount(subtotal)}</span>
                                            {isUSD && <span className="gtq-equivalent">≈ {formatCurrency(subtotal * exchangeRate, 'GTQ')}</span>}
                                        </div>
                                    </div>
                                    {hasAgencyCommission && (
                                        <>
                                            <div className="summary-row summary-row-compact">
                                                <span className="summary-label">Comisión de agencia</span>
                                                <div className="summary-col-right">
                                                    <span className="summary-value summary-value-accent">{formatAmount(agencyCommissionTotal)}</span>
                                                    {isUSD && <span className="gtq-equivalent">≈ {formatCurrency(agencyCommissionTotal * exchangeRate, 'GTQ')}</span>}
                                                </div>
                                            </div>
                                            <div className="summary-row summary-row-highlight">
                                                <div>
                                                    <span className="summary-label">Base imponible</span>
                                                    <p className="summary-note">IVA y timbre se calculan sobre esta base.</p>
                                                </div>
                                                <div className="summary-col-right">
                                                    <span className="summary-value summary-value-strong">{formatAmount(taxableBase)}</span>
                                                    {isUSD && <span className="gtq-equivalent">≈ {formatCurrency(taxableBase * exchangeRate, 'GTQ')}</span>}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                    <div className="summary-spacer"></div>
                                    <div className="summary-row">
                                        <span className="total-estimado-label">Total Estimado</span>
                                    </div>
                                    <div className="grand-total">
                                        <span className="integer">{grandTotalParts.symbol}{grandTotalParts.integer}</span>
                                        <span className="cents">{grandTotalParts.decimalSeparator}{grandTotalParts.fraction}</span>
                                    </div>
                                    {isUSD && (
                                        <span className="gtq-equivalent grand-total-gtq">≈ {formatCurrency(grandTotal * exchangeRate, 'GTQ')}</span>
                                    )}
                                </div>

                                <ModifierList
                                    title="Ajustes"
                                    baseLabel="Subtotal"
                                    baseAmount={financials.extrasTotal}
                                    itemNamePlaceholder="Nombre del ajuste..."
                                    deleteItemTitle="Eliminar ajuste"
                                    currencySymbol={currencySymbol}
                                    readOnly={readOnly}
                                    isExpanded={isExtrasExpanded}
                                    items={form.extras}
                                    onToggleExpanded={() => setIsExtrasExpanded((current) => !current)}
                                    onUpdateItem={(itemId, updates) => updateExtra(itemId, updates)}
                                    onRemoveItem={removeExtra}
                                    onAddItem={addExtra}
                                    resolveAmount={(item) => item.type === 'fixed' ? item.value : subtotal * (item.value / 100)}
                                    formatAmount={formatAmount}
                                />

                                <ModifierList
                                    title="Impuestos"
                                    baseLabel={taxesBaseLabel}
                                    baseAmount={taxesBaseAmount}
                                    itemNamePlaceholder="Nombre del impuesto..."
                                    deleteItemTitle="Eliminar impuesto"
                                    currencySymbol={currencySymbol}
                                    readOnly={readOnly}
                                    isExpanded={isTaxesExpanded}
                                    items={form.taxes}
                                    presets={taxPresets}
                                    onToggleExpanded={() => setIsTaxesExpanded((current) => !current)}
                                    onUpdateItem={(itemId, updates) => updateTax(itemId, updates)}
                                    onRemoveItem={removeTax}
                                    onAddItem={(preset) => {
                                        if (preset) {
                                            const isCommission = preset.name === 'Comisión de agencia';
                                            updateForm('taxes', [...form.taxes, {
                                                id: crypto.randomUUID(),
                                                ...preset,
                                                ...(isCommission ? { isAgencyCommission: true } : {}),
                                            }]);
                                        } else {
                                            addTax();
                                        }
                                    }}
                                    resolveAmount={(item) => calculateTaxAmount(item, preTaxTotal, taxableBase)}
                                    formatAmount={formatAmount}
                                />

                                {quoteId && (
                                    <DeliveryPhoto
                                        quoteId={quoteId}
                                        initialPhotoUrl={form.deliveryPhotoUrl || null}
                                        initialNotes={form.deliveryNotes || null}
                                        onPhotoUploaded={(url) => updateForm('deliveryPhotoUrl', url)}
                                        onNotesUpdated={(notes) => updateForm('deliveryNotes', notes)}
                                    />
                                )}
                            </div>
                        </div>
                    </section>
                </main>

                <ShareQuoteModal
                    key={`${isShareModalOpen}-${shareMessage}`}
                    isOpen={isShareModalOpen}
                    onClose={() => setIsShareModalOpen(false)}
                    defaultMessage={shareMessage}
                    shareUrl={shareUrl}
                    onCopy={async () => {
                        setIsShareModalOpen(false);
                    }}
                />

                <SaveAsTemplateModal
                    isOpen={isTemplateModalOpen}
                    onClose={() => setIsTemplateModalOpen(false)}
                    onSave={handleSaveAsTemplate}
                    defaultName={form.brand?.name || form.projectName}
                />

                <ConfirmDialog
                    open={showDeleteConfirm}
                    title="Mover a la papelera"
                    message={`¿Estás seguro de mover la cotización ${form.quoteNumber} a la papelera? Podrás restaurarla o eliminarla permanentemente desde allí.`}
                    confirmLabel="Mover a la papelera"
                    cancelLabel="Cancelar"
                    destructive
                    onConfirm={async () => {
                        if (quoteId && form.quoteNumber) {
                            await deleteQuote(quoteId, form.quoteNumber);
                            setShowDeleteConfirm(false);
                            router.push('/dashboard/quotes');
                        }
                    }}
                    onCancel={() => setShowDeleteConfirm(false)}
                />
            </div>
        </PageTransition>
    );
}
