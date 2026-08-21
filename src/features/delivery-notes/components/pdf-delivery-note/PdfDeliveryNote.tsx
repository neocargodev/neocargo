import React from 'react';
import { Document, Page, Text, View, Image } from '@react-pdf/renderer';
import type { DeliveryNote } from '../../delivery-notes.types';
import { getDeliveryNoteStyles } from './PdfDeliveryNote.styles';

interface PdfDeliveryNoteProps {
    note: DeliveryNote;
}

export const PdfDeliveryNote = ({ note }: PdfDeliveryNoteProps) => {
    // Format Date: e.g., DD/MM/YYYY
    const formatDate = (dateStr: string) => {
        try {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                return `${parts[2]}/${parts[1]}/${parts[0]}`;
            }
            return new Date(dateStr).toLocaleDateString('es-GT', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    const formattedDate = formatDate(note.date);
    const logoTopPath = '/images/neo-cargo-logo.png';

    // 15 rows to replicate physical delivery note form height
    const maxRows = 15;
    const items = note.items || [];
    const emptyRowsCount = Math.max(0, maxRows - items.length);
    const emptyRows = Array.from({ length: emptyRowsCount });

    const renderPageContent = (pageType: 'original' | 'copia' | 'duplicado') => {
        const isColor = pageType === 'original';
        const styles = getDeliveryNoteStyles(isColor);

        // Assets depending on color vs B&W
        const stripePath = isColor ? '/images/delivery-stripe.png' : '/images/delivery-stripe-bw.png';
        const emailIconPath = isColor ? '/images/icon-email-circle.png' : '/images/icon-email-circle-bw.png';
        const phoneIconPath = isColor ? '/images/icon-phone-circle.png' : '/images/icon-phone-circle-bw.png';
        const footerLogoPath = isColor ? '/images/neo-cargo-logo-letras.png' : '/images/neo-cargo-logo-letras-bw.png';

        return (
            <View style={{ flex: 1 }}>
                {/* ── Top Decorative Stripe ── */}
                <Image src={stripePath} style={styles.topStripe} />

                {/* ── Main Content Container ── */}
                <View style={styles.pageContent}>
                    {/* ── Header: Symmetric 2-Column Grid ── */}
                    <View style={styles.headerRow}>
                        <View style={styles.headerLeft}>
                            <Image src={logoTopPath} style={styles.logoImg} />
                            
                            {/* Contact with circular icons */}
                            <View style={styles.contactRow}>
                                <Image src={emailIconPath} style={styles.contactIcon} />
                                <Text style={styles.contactText}>envios@transneocargo.com</Text>
                            </View>
                            <View style={styles.contactRow}>
                                <Image src={phoneIconPath} style={styles.contactIcon} />
                                <Text style={styles.contactText}>5966-0698 / 3691-9598</Text>
                            </View>
                        </View>
                        <View style={styles.headerRight}>
                            <View style={styles.numberBox}>
                                <Text style={styles.numberLabel}>Número de envío</Text>
                                <Text style={styles.numberValue}>{note.delivery_number}</Text>
                            </View>
                            <View style={styles.dateBox}>
                                <View style={styles.dateBanner}>
                                    <Text style={styles.dateBannerText}>Fecha:</Text>
                                </View>
                                <View style={styles.dateValueBox}>
                                    <Text style={styles.dateValue}>{formattedDate}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* ── Addresses: Retiro & Entrega ── */}
                    <View style={styles.addressSection}>
                        <View style={styles.addressCol}>
                            <Text style={styles.pillTitle}>Datos de Retiro</Text>
                            <View style={styles.fieldRow}>
                                <Text style={styles.fieldLabel}>Entrega:</Text>
                                <Text style={styles.fieldValue}>{note.retiro_entrega || ''}</Text>
                            </View>
                            <View style={styles.fieldRow}>
                                <Text style={styles.fieldLabel}>Teléfono:</Text>
                                <Text style={styles.fieldValue}>{note.retiro_telefono || ''}</Text>
                            </View>
                            <View style={styles.fieldRow}>
                                <Text style={styles.fieldLabel}>Dirección:</Text>
                                <Text style={styles.fieldValue}>{note.retiro_direccion || ''}</Text>
                            </View>
                        </View>

                        <View style={styles.addressCol}>
                            <Text style={styles.pillTitle}>Datos de Entrega</Text>
                            <View style={styles.fieldRow}>
                                <Text style={styles.fieldLabel}>Entrega:</Text>
                                <Text style={styles.fieldValue}>{note.entrega_entrega || ''}</Text>
                            </View>
                            <View style={styles.fieldRow}>
                                <Text style={styles.fieldLabel}>Teléfono:</Text>
                                <Text style={styles.fieldValue}>{note.entrega_telefono || ''}</Text>
                            </View>
                            <View style={styles.fieldRow}>
                                <Text style={styles.fieldLabel}>Dirección:</Text>
                                <Text style={styles.fieldValue}>{note.entrega_direccion || ''}</Text>
                            </View>
                        </View>
                    </View>

                    {/* ── Unidad Row ── */}
                    <View style={styles.unidadRow}>
                        <Text style={styles.unidadLabel}>Datos de Unidad:</Text>
                        <Text style={styles.unidadValue}>{note.retiro_unidad || ''}</Text>
                    </View>

                    {/* ── Items Table ── */}
                    <View style={styles.tableWrapper}>
                        <View style={styles.tableHeader}>
                            <View style={styles.colCant}>
                                <Text style={styles.tableHeaderCell}>Cantidad</Text>
                            </View>
                            <View style={styles.colDesc}>
                                <Text style={styles.tableHeaderCell}>Descripción</Text>
                            </View>
                        </View>

                        {/* Render filled rows */}
                        {items.map((item, idx) => (
                            <View key={`item-${idx}`} style={styles.tableRow}>
                                <View style={styles.colCant}>
                                    <Text style={[styles.tableCell, styles.cellCant]}>{item.cantidad}</Text>
                                </View>
                                <View style={styles.colDesc}>
                                    <Text style={[styles.tableCell, styles.cellDesc]}>{item.descripcion}</Text>
                                </View>
                            </View>
                        ))}

                        {/* Render empty rows to fill grid */}
                        {emptyRows.map((_, idx) => (
                            <View key={`empty-${idx}`} style={styles.tableRow}>
                                <View style={styles.colCant}>
                                    <Text style={[styles.tableCell, styles.cellCant]}></Text>
                                </View>
                                <View style={styles.colDesc}>
                                    <Text style={[styles.tableCell, styles.cellDesc]}></Text>
                                </View>
                            </View>
                        ))}
                    </View>

                    {/* ── Signatures: 3 Equal Columns ── */}
                    <View style={styles.signatureSection}>
                        {/* Entrega */}
                        <View style={styles.signatureCol}>
                            {note.firma_entrega_data ? (
                                <Image src={note.firma_entrega_data} style={styles.signatureImg} />
                            ) : null}
                            <View style={styles.signatureLine}>
                                <Text style={styles.signatureLabel}>Nombre y firma</Text>
                                <Text style={styles.signatureLabelBold}>Entrega</Text>
                                {note.firma_entrega_nombre ? (
                                    <Text style={styles.signatureName}>({note.firma_entrega_nombre})</Text>
                                ) : null}
                            </View>
                        </View>

                        {/* Recibe */}
                        <View style={styles.signatureCol}>
                            {note.firma_recibe_data ? (
                                <Image src={note.firma_recibe_data} style={styles.signatureImg} />
                            ) : null}
                            <View style={styles.signatureLine}>
                                <Text style={styles.signatureLabel}>Nombre y firma</Text>
                                <Text style={styles.signatureLabelBold}>Recibe</Text>
                                {note.firma_recibe_nombre ? (
                                    <Text style={styles.signatureName}>({note.firma_recibe_nombre})</Text>
                                ) : null}
                            </View>
                        </View>

                        {/* Piloto */}
                        <View style={styles.signatureCol}>
                            {note.firma_piloto_data ? (
                                <Image src={note.firma_piloto_data} style={styles.signatureImg} />
                            ) : null}
                            <View style={styles.signatureLine}>
                                <Text style={styles.signatureLabel}>Nombre y firma</Text>
                                <Text style={styles.signatureLabelBold}>Piloto</Text>
                                {note.firma_piloto_nombre ? (
                                    <Text style={styles.signatureName}>({note.firma_piloto_nombre})</Text>
                                ) : null}
                            </View>
                        </View>
                    </View>

                    {/* ── Footer ── */}
                    <View style={styles.footer}>
                        <Image src={footerLogoPath} style={styles.footerLogo} />
                        <Text style={styles.footerLocation}>Ciudad de Guatemala, Guatemala</Text>
                        {pageType === 'original' ? (
                            <Text style={styles.footerPageType}>ORIGINAL - CLIENTE</Text>
                        ) : pageType === 'copia' ? (
                            <Text style={styles.footerPageTypeGray}>COPIA</Text>
                        ) : (
                            <Text style={styles.footerPageTypeGray}>DUPLICADO</Text>
                        )}
                    </View>
                </View>

                {/* ── Bottom Decorative Stripe (at the very bottom of the page) ── */}
                <Image src={stripePath} style={styles.bottomStripe} />
            </View>
        );
    };

    const colorStyles = getDeliveryNoteStyles(true);
    const bwStyles = getDeliveryNoteStyles(false);

    return (
        <Document>
            {/* Page 1: Original - Cliente (Color) */}
            <Page size={[396, 612]} style={colorStyles.page}>
                {renderPageContent('original')}
            </Page>

            {/* Page 2: Copia (Blanco y Negro) */}
            <Page size={[396, 612]} style={bwStyles.page}>
                {renderPageContent('copia')}
            </Page>

            {/* Page 3: Duplicado (Blanco y Negro) */}
            <Page size={[396, 612]} style={bwStyles.page}>
                {renderPageContent('duplicado')}
            </Page>
        </Document>
    );
};
