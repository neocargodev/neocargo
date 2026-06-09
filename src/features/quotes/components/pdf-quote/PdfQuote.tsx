import React from 'react';
import { Document, Page, Text, View, Image, Font } from '@react-pdf/renderer';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { calculateExtrasTotal, calculateTaxAmount, calculateTaxSummary, isAgencyCommissionTax } from '@/lib/utils/financials';

import type { PdfQuoteProps, PdfQuoteData } from './PdfQuote.types';
export type { PdfQuoteData };
import { styles } from './PdfQuote.styles';
import { UNIT_OPTIONS } from '@/lib/constants';

/** Returns the human-readable unit label (plural-aware). Omits 'unidad' — it's implied. */
const getUnitLabel = (qty: number, unit?: string): string => {
    if (!unit || unit === 'unidad') return '';
    const opt = UNIT_OPTIONS.find(u => u.value === unit);
    if (!opt) return '';
    return qty === 1 ? opt.label : opt.labelPlural;
};

Font.register({
    family: 'Inter-Black',
    src: '/fonts/Inter/static/Inter_28pt-Black.ttf',
});

export const PdfQuote = ({ quote, qrBase64, showAgencyCommission = false }: PdfQuoteProps) => {
    const sections = quote.data?.sections || [];
    const extras = quote.data?.extras || [];
    const taxes = quote.data?.taxes || [];
    const cur = quote.currency as 'GTQ' | 'USD';
    const projectDescription = quote.project_description || quote.description;

    const visibleTaxes = showAgencyCommission ? taxes : taxes.filter((tax) => !isAgencyCommissionTax(tax));
    const extrasTotal = calculateExtrasTotal(quote.subtotal, extras);
    const preTaxTotal = quote.subtotal + extrasTotal;
    const { taxableBase } = calculateTaxSummary(preTaxTotal, taxes);
    const commissionTaxes = visibleTaxes.filter((tax) => isAgencyCommissionTax(tax));
    const regularTaxes = visibleTaxes.filter((tax) => !isAgencyCommissionTax(tax));
    const hasAgencyCommission = taxes.some((tax) => isAgencyCommissionTax(tax));
    const isClientCommissionView = hasAgencyCommission && !showAgencyCommission;
    const displayedSubtotal = isClientCommissionView ? taxableBase : quote.subtotal;
    const displayedExtras = isClientCommissionView ? [] : extras;
    const displayedCommissionTaxes = showAgencyCommission ? commissionTaxes : [];

    const formattedDate = new Date(quote.created_at).toLocaleDateString('es-GT', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    return (
        <Document>
            <Page size="LETTER" style={styles.page}>

                {/* ── Header (first page only): Logo + 3-Column Info Grid + line ── */}
                <View style={styles.fixedHeader}>
                    <View style={styles.mainLogoWrapper}>
                        <Text style={[styles.mainLogoText, { fontFamily: 'Inter-Black' }]}>[MAC ESTUDIOS]</Text>
                    </View>
                    <View style={styles.topGrid}>
                        {/* Col 1: Cliente */}
                        <View style={styles.topGridCol1}>
                            <Text style={styles.textMediumXs}>{(quote.brand_name || 'N/A').toUpperCase()}</Text>
                        </View>
                        {/* Col 2: Agencia + Contacto */}
                        <View style={styles.topGridCol2}>
                            {quote.agency_name && (
                                <Text style={styles.textMediumXs}>Agencia: {quote.agency_name.toUpperCase()}</Text>
                            )}
                            {quote.contact_name && (
                                <Text style={styles.textMediumXs}>Contacto: {quote.contact_name.toUpperCase()}</Text>
                            )}
                        </View>
                        {/* Col 3: COT# + Fecha */}
                        <View style={styles.topGridCol3}>
                            <Text style={[styles.textMediumXs, styles.textRed]}>{quote.quote_number.toUpperCase()}</Text>
                            <Text style={styles.textMediumXs}>{formattedDate.toUpperCase()}</Text>
                        </View>
                    </View>
                </View>

                <View style={{ flexGrow: 1 }}>

                    {/* ── Project Title & Description ── */}
                    <View style={styles.projectBlock}>
                        <Text style={styles.projectTitle}>{(quote.project_name || 'PROYECTO').toUpperCase()}</Text>
                        {projectDescription && (
                            <Text style={styles.projectDesc}>{projectDescription}</Text>
                        )}
                    </View>

                    {/* ── Line Items ── */}
                    <View style={styles.itemsWrapper}>
                        {sections.map((section, sIdx) => {
                            const isGlobal = section.mode === 'global';
                            return (
                            <View wrap={false} key={sIdx}>
                                <Text style={[styles.sectionTitle, sIdx === 0 ? { marginTop: 0 } : {}]}>[{section.name.toUpperCase()}]</Text>
                                {isClientCommissionView ? (
                                    section.items.map((item, iIdx) => (
                                        <View style={iIdx === section.items.length - 1 ? styles.itemRowLast : styles.itemRow} key={iIdx}>
                                            <View style={styles.colDescOnly}>
                                                <Text style={styles.itemName}>{item.name}</Text>
                                            </View>
                                        </View>
                                    ))
                                ) : isGlobal ? (
                                    <>
                                        {section.items.map((item, iIdx) => (
                                            <View style={iIdx === section.items.length - 1 ? styles.itemRowLast : styles.itemRow} key={iIdx}>
                                                <View style={styles.colDesc}>
                                                    <Text style={styles.itemName}>{item.name}</Text>
                                                </View>
                                            </View>
                                        ))}
                                        <View style={styles.itemRowLast}>
                                            <View style={{ flex: 8 }} />
                                            <Text style={[styles.itemVal, styles.colTotal]}>{formatCurrency(section.globalPrice, cur)}</Text>
                                        </View>
                                    </>
                                ) : (
                                    section.items.map((item, iIdx) => {
                                        const isLast = iIdx === section.items.length - 1;
                                        return (
                                            <View style={isLast ? styles.itemRowLast : styles.itemRow} key={iIdx}>
                                                <View style={styles.colDesc}>
                                                    <Text style={styles.itemName}>{item.name}</Text>
                                                </View>
                                                <Text style={[styles.itemVal, styles.colQty]}>
                                                    {item.qty} {getUnitLabel(item.qty, item.unit)}
                                                </Text>
                                                <Text style={[styles.itemVal, styles.colPrice]}>{formatCurrency(item.price, cur)}</Text>
                                                <Text style={[styles.itemVal, styles.colTotal]}>{formatCurrency(item.qty * item.price, cur)}</Text>
                                            </View>
                                        );
                                    })
                                )}
                            </View>
                            );
                        })}
                    </View>

                    {/* ── Bottom Section (pushed down) ── */}
                    <View style={styles.bottomWrapper}>

                        {/* Totals + QR row */}
                        <View style={styles.totalsQrRow}>

                            {/* QR Column (left) */}
                            <View style={styles.qrCol}>
                                {qrBase64 ? (
                                    <View style={styles.qrBox}>
                                        {/* eslint-disable-next-line jsx-a11y/alt-text */}
                                        <Image src={qrBase64} style={styles.qrImg} />
                                    </View>
                                ) : (
                                    <View style={{ width: 120, height: 120, marginBottom: 4 }} />
                                )}
                                <Text style={styles.qrLabel}>Cotización en línea</Text>
                            </View>

                            {/* Totals Column (right) */}
                            <View style={styles.totalsBox}>
                                <View style={styles.totalLine}>
                                    <Text style={styles.totalLabel}>Subtotal:</Text>
                                    <Text style={styles.totalVal}>{formatCurrency(displayedSubtotal, cur)}</Text>
                                </View>

                                {displayedExtras.map((extra, idx) => {
                                    const amt = extra.type === 'fixed' ? extra.value : quote.subtotal * (extra.value / 100);
                                    return (
                                        <View style={styles.totalLine} key={`ext-${idx}`}>
                                            <Text style={styles.totalLabel}>{extra.name}:</Text>
                                            <Text style={styles.totalVal}>{formatCurrency(Math.abs(amt), cur)}</Text>
                                        </View>
                                    );
                                })}

                                {displayedCommissionTaxes.map((tax, idx) => {
                                    const amt = calculateTaxAmount(tax, preTaxTotal, taxableBase);
                                    return (
                                        <View style={styles.totalLine} key={`tax-${idx}`}>
                                            <Text style={styles.totalLabel}>{tax.name}:</Text>
                                            <Text style={styles.totalVal}>{formatCurrency(amt, cur)}</Text>
                                        </View>
                                    );
                                })}

                                 {hasAgencyCommission && showAgencyCommission && (
                                    <View style={styles.totalLineBase}>
                                        <Text style={styles.totalLabel}>Base imponible:</Text>
                                        <Text style={styles.totalValRed}>{formatCurrency(taxableBase, cur)}</Text>
                                    </View>
                                )}

                                {regularTaxes.map((tax, idx) => {
                                    const amt = calculateTaxAmount(tax, preTaxTotal, taxableBase);
                                    return (
                                        <View style={styles.totalLine} key={`tax-regular-${idx}`}>
                                            <Text style={styles.totalLabel}>{tax.name}:</Text>
                                            <Text style={styles.totalVal}>{formatCurrency(amt, cur)}</Text>
                                        </View>
                                    );
                                })}

                                <View style={styles.grandTotalLine}>
                                    <Text style={styles.grandTotalLabel}>Total ({cur}):</Text>
                                    <Text style={styles.grandTotalVal}>{formatCurrency(quote.total, cur)}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Terms Block — pushed to bottom of page */}
                    <View style={styles.termsWrapper} wrap={false}>
                        <Text style={styles.termsHeading}>Términos & Condiciones:</Text>
                        {quote.data?.terms ? (
                            <Text style={styles.termsText}>{quote.data.terms}</Text>
                        ) : (
                            <>
                                <Text style={styles.termsText}>1. Este presupuesto tiene una validez de 15 días.</Text>
                                <Text style={styles.termsText}>2. Esta cotización no incluye modelos.</Text>
                                <Text style={styles.termsText}>3. Esta cotización no incluye pago de locaciones.</Text>
                            </>
                        )}
                    </View>
                </View>

                {/* Footer (fixed at bottom of every page) */}
                <View style={styles.footerGrid} fixed>
                    <View style={styles.footerColLeft}>
                        <Text style={styles.footerText}>Mac Estudios S.A.</Text>
                        <Text style={styles.footerTextLight}>2a Calle 15-45 zona 13, GTM</Text>
                    </View>
                    <View style={styles.footerColCenter}>
                        <Text style={styles.footerText}>+502 2339 1617</Text>
                        <Text style={styles.footerTextLight}>gerencia@macestudios.com</Text>
                    </View>
                    <View style={styles.footerColRight}>
                        {/* eslint-disable-next-line jsx-a11y/alt-text */}
                        <Image src="/images/mac-estudios-logo.png" style={{ width: 28, height: 28, objectFit: 'contain' }} />
                    </View>
                </View>

            </Page>
        </Document>
    );
};
