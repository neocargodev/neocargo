import React from 'react';
import { Document, Page, Text, View, Image } from '@react-pdf/renderer';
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

    const logoPath = quote.company_info?.logoUrl || '/images/neo-cargo-logo.png';

    return (
        <Document>
            <Page size="LETTER" style={styles.page}>

                {/* ── Cabecera Corporativa: Logo (Izquierda) + Detalles de Cotización (Derecha) ── */}
                <View style={styles.fixedHeader}>
                    <View style={styles.headerRow}>
                        {logoPath ? (
                            <Image src={logoPath} style={styles.logoImg} />
                        ) : (
                            <Text style={styles.companyNamePlaceholder}>{quote.company_info?.name || 'NEOCARGO'}</Text>
                        )}
                        <View style={styles.headerInfo}>
                            <Text style={styles.quoteTitle}>Cotización</Text>
                            <Text style={styles.quoteNumber}>{quote.quote_number.toUpperCase()}</Text>
                            <Text style={styles.quoteDate}>{formattedDate.toUpperCase()}</Text>
                        </View>
                    </View>
                </View>

                <View style={{ flexGrow: 1 }}>

                    {/* ── Bloque de Proyecto ── */}
                    <View style={styles.projectBlock}>
                        <Text style={styles.projectLabel}>Proyecto</Text>
                        <Text style={styles.projectTitle}>{(quote.project_name || 'PROYECTO').toUpperCase()}</Text>
                        {projectDescription && (
                            <Text style={styles.projectDesc}>{projectDescription}</Text>
                        )}
                    </View>

                    {/* ── Datos de Emisor y Cliente ── */}
                    <View style={styles.detailsRow}>
                        {/* Columna 1: Cliente (Cotizado a) */}
                        <View style={styles.detailsCol}>
                            <Text style={styles.detailsHeading}>Cotizado a:</Text>
                            <Text style={styles.detailsTextBrand}>{(quote.brand_name || 'N/A').toUpperCase()}</Text>
                            {quote.agency_name && (
                                <Text style={styles.detailsText}>Agencia: {quote.agency_name.toUpperCase()}</Text>
                            )}
							{quote.contact_name && (
                                <Text style={styles.detailsText}>Contacto: {quote.contact_name.toUpperCase()}</Text>
                            )}
                        </View>

                        {/* Columna 2: Emisor (Emitido por) */}
                        <View style={styles.detailsCol}>
                            <Text style={styles.detailsHeading}>Emitido por:</Text>
                            <Text style={styles.detailsTextCompanyName}>{(quote.company_info?.name || 'NEOCARGO').toUpperCase()}</Text>
                            {quote.company_info?.address && (
                                <Text style={styles.detailsText}>{quote.company_info.address.toUpperCase()}</Text>
                            )}
                            {quote.company_info?.phone && (
                                <Text style={styles.detailsText}>Teléfono: {quote.company_info.phone}</Text>
                            )}
                            {quote.company_info?.email && (
                                <Text style={styles.detailsText}>Correo: {quote.company_info.email.toLowerCase()}</Text>
                            )}
                        </View>

                        {/* Columna 3: Envío y Entrega */}
                        {(quote.data?.shippingDate || quote.data?.deliveryDate || (quote.data?.shippingAddress?.details || quote.data?.shippingAddress?.municipality)) && (
                            <View style={styles.detailsCol}>
                                <Text style={styles.detailsHeading}>Entrega y Logística:</Text>
                                {quote.data?.shippingDate && (
                                    <Text style={styles.detailsText}>
                                        Fecha de Envío: {new Date(quote.data.shippingDate).toLocaleDateString('es-GT', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                    </Text>
                                )}
                                {quote.data?.deliveryDate && (
                                    <Text style={styles.detailsText}>
                                        Fecha de Entrega: {new Date(quote.data.deliveryDate).toLocaleDateString('es-GT', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                    </Text>
                                )}
                                {(quote.data?.shippingAddress?.details || quote.data?.shippingAddress?.municipality) && (
                                    <Text style={styles.detailsText}>
                                        Lugar de Entrega: {(() => {
                                            const addr = quote.data?.shippingAddress;
                                            if (!addr) return '';
                                            const parts = [];
                                            if (addr.details) parts.push(addr.details);
                                            if (addr.zone && addr.zone !== 'none' && addr.zone !== '') parts.push(`Zona ${addr.zone}`);
                                            if (addr.municipality) parts.push(addr.municipality);
                                            if (addr.department) parts.push(addr.department);
                                            return parts.join(', ').toUpperCase();
                                        })()}
                                    </Text>
                                )}
                            </View>
                        )}
                    </View>

                    {/* ── Tabla de Items ── */}
                    <View style={styles.itemsWrapper}>
                        {/* Cabecera de la Tabla */}
                        {!isClientCommissionView && (
                            <View style={styles.tableHeader}>
                                <Text style={[styles.tableHeaderCol, styles.colDesc]}>Descripción</Text>
                                <Text style={[styles.tableHeaderCol, styles.colQty]}>Cant.</Text>
                                <Text style={[styles.tableHeaderCol, styles.colPrice]}>Precio</Text>
                                <Text style={[styles.tableHeaderCol, styles.colTotal]}>Total</Text>
                            </View>
                        )}

                        {sections.map((section, sIdx) => {
                            const isGlobal = section.mode === 'global';
                            return (
                                <View wrap={false} key={sIdx}>
                                    <View style={styles.sectionHeader}>
                                        <Text style={styles.sectionTitleText}>{section.name.toUpperCase()}</Text>
                                    </View>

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

                    {/* ── Totales y Código QR ── */}
                    <View style={styles.bottomWrapper}>
                        <View style={styles.totalsQrRow}>

                            {/* QR (Izquierda) */}
                            <View style={styles.qrCol}>
                                {qrBase64 ? (
                                    <View style={styles.qrBox}>
                                        <Image src={qrBase64} style={styles.qrImg} />
                                    </View>
                                ) : (
                                    <View style={{ width: 80, height: 80, marginBottom: 4 }} />
                                )}
                                <Text style={styles.qrLabel}>Cotización en línea</Text>
                            </View>

                            {/* Totales (Derecha) */}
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

                    {/* Términos y Condiciones */}
                    <View style={styles.termsWrapper} wrap={false}>
                        <Text style={styles.termsHeading}>Términos y Condiciones:</Text>
                        {quote.data?.terms ? (
                            quote.data.terms.split(/\r?\n/).map((line, idx) => (
                                <Text key={idx} style={styles.termsText}>{line}</Text>
                            ))
                        ) : (
                            <>
                                <Text style={styles.termsText}>1. Este presupuesto tiene una validez de 15 días.</Text>
                                <Text style={styles.termsText}>2. Esta cotización no incluye modelos.</Text>
                                <Text style={styles.termsText}>3. Esta cotización no incluye pago de locaciones.</Text>
                            </>
                        )}
                    </View>
                </View>

                {/* Pie de Página (Fijo al final de cada página) */}
                <View style={styles.footerGrid} fixed>
                    <View style={styles.footerColLeft}>
                        <Text style={styles.footerText}>{quote.company_info?.name || 'NEOCARGO'}</Text>
                        {quote.company_info?.address && (
                            <Text style={styles.footerTextLight}>{quote.company_info.address.toUpperCase()}</Text>
                        )}
                    </View>
                    <View style={styles.footerColCenter}>
                        {quote.company_info?.phone && (
                            <Text style={styles.footerText}>T: {quote.company_info.phone}</Text>
                        )}
                        {quote.company_info?.email && (
                            <Text style={styles.footerTextLight}>E: {quote.company_info.email.toLowerCase()}</Text>
                        )}
                    </View>
                    <View style={styles.footerColRight}>
                        {logoPath ? (
                            <Image src={logoPath} style={{ width: 44, height: 18, objectFit: 'contain' }} />
                        ) : null}
                    </View>
                </View>

            </Page>
        </Document>
    );
};
