import ExcelJS from 'exceljs';
import { generateQRDataUrl } from '../utils/qrcode';
import { formatCurrency } from '../utils/formatCurrency';
import { calculateExtrasTotal, calculateTaxAmount, calculateTaxSummary, isAgencyCommissionTax } from '../utils/financials';
import { logger } from '../logger';
import type { PdfQuoteData } from '@/features/quotes/components/pdf-quote/PdfQuote';

export async function generateQuoteExcel(quote: PdfQuoteData, clientUrl: string, showAgencyCommission = false) {
    try {
        const workbook = new ExcelJS.Workbook();
        workbook.creator = quote.company_info?.name || 'Agencia';
        workbook.created = new Date();
        const cur = quote.currency as 'GTQ' | 'USD';

        const sheet = workbook.addWorksheet('Cotización', {
            views: [{ showGridLines: false }],
            pageSetup: { paperSize: 1 as ExcelJS.PaperSize, printArea: 'A1:E100' } // Letter size
        });

        // ── Default styles ──
        const fontRegular = { name: 'Inter', size: 10, color: { argb: 'FF111111' } };
        const fontBold = { name: 'Inter', size: 10, bold: true, color: { argb: 'FF111111' } };
        const fontMuted = { name: 'Inter', size: 9, color: { argb: 'FF666666' } };
        const redAccent = 'FFE53935';

        // Columns setup
        sheet.columns = [
            { key: 'gap', width: 3 },        // A: small left margin
            { key: 'item', width: 45 },      // B: Descripción
            { key: 'qty', width: 10 },       // C: Cant.
            { key: 'price', width: 18 },     // D: Precio Unitario
            { key: 'total', width: 20 },     // E: Total
        ];

        // 1. Fetch Logo
        let logoId: number | undefined;
        try {
            const response = await fetch('/images/mac-estudios-logo.png');
            if (response.ok) {
                const blobLogo = await response.blob();
                const logoBase64 = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result as string);
                    reader.readAsDataURL(blobLogo);
                });
                const logoBase64Data = logoBase64.split(',')[1];
                logoId = workbook.addImage({
                    base64: logoBase64Data,
                    extension: 'png',
                });
            }
        } catch (e) {
            logger.warn('Failed to load logo for Excel', { error: e });
        }

        // Padding top
        sheet.addRow([]); // r1
        sheet.addRow([]); // r2

        // Row 2-4: Header block with Logo & Meta data
        const hRow1 = sheet.getRow(2);
        hRow1.getCell('D').value = {
            richText: [
                { text: 'Número de cotización: ', font: fontBold },
                { text: quote.quote_number, font: { name: 'Inter', size: 10, bold: true, color: { argb: redAccent } } }
            ]
        };
        hRow1.getCell('D').alignment = { horizontal: 'right', vertical: 'middle' };
        sheet.mergeCells('D2:E2');

        const hRow2 = sheet.getRow(3);
        hRow2.getCell('D').value = {
            richText: [
                { text: 'Fecha de emisión: ', font: fontBold },
                { text: new Date(quote.created_at).toLocaleDateString('es-GT'), font: fontRegular }
            ]
        };
        hRow2.getCell('D').alignment = { horizontal: 'right', vertical: 'middle' };
        sheet.mergeCells('D3:E3');

        // Add Logo over B2 (col 1, row 1 in 0-indexed coords)
        if (logoId !== undefined) {
            sheet.addImage(logoId, {
                tl: { col: 1, row: 1 }, 
                ext: { width: 45, height: 45 }
            });
        }

        sheet.addRow([]); // r4
        sheet.addRow([]); // r5

        // Client Info block
        const clientLine1 = sheet.addRow([]);
        clientLine1.getCell('B').value = {
            richText: [
                { text: 'Cliente: ', font: fontBold },
                { text: quote.brand_name || 'N/A', font: fontRegular }
            ]
        };
        if (quote.agency_name) {
            const clientLine2 = sheet.addRow([]);
            clientLine2.getCell('B').value = {
                richText: [
                    { text: 'Agencia: ', font: fontBold },
                    { text: quote.agency_name, font: fontRegular }
                ]
            };
        }
        if (quote.contact_name) {
            const clientLine3 = sheet.addRow([]);
            clientLine3.getCell('B').value = {
                richText: [
                    { text: 'Contacto: ', font: fontBold },
                    { text: quote.contact_name, font: fontRegular }
                ]
            };
        }

        // Add shipping and delivery info in Excel metadata
        const extData = quote.data as any;
        if (extData?.shippingDate) {
            const shipRow = sheet.addRow([]);
            shipRow.getCell('B').value = {
                richText: [
                    { text: 'Fecha de envío: ', font: fontBold },
                    { text: new Date(extData.shippingDate).toLocaleDateString('es-GT'), font: fontRegular }
                ]
            };
        }
        if (extData?.deliveryDate) {
            const delivRow = sheet.addRow([]);
            delivRow.getCell('B').value = {
                richText: [
                    { text: 'Fecha de entrega: ', font: fontBold },
                    { text: new Date(extData.deliveryDate).toLocaleDateString('es-GT'), font: fontRegular }
                ]
            };
        }
        if (extData?.shippingAddress?.details || extData?.shippingAddress?.municipality) {
            const formatAddress = (addr?: { department?: string; municipality?: string; zone?: string; details?: string }) => {
                if (!addr) return '';
                const parts = [];
                if (addr.details) parts.push(addr.details);
                if (addr.zone && addr.zone !== 'none' && addr.zone !== '') parts.push(`Zona ${addr.zone}`);
                if (addr.municipality) parts.push(addr.municipality);
                if (addr.department) parts.push(addr.department);
                return parts.join(', ');
            };
             const addrRow = sheet.addRow([]);
             addrRow.getCell('B').value = {
                 richText: [
                     { text: 'Dirección de entrega: ', font: fontBold },
                     { text: formatAddress(extData.shippingAddress), font: fontRegular }
                 ]
             };
        }

        sheet.addRow([]);

        // Project Title & Description (with top border to mirror PDF headerBottom line)
        const pLine1 = sheet.addRow([]);
        pLine1.getCell('B').value = {
            richText: [
                { text: 'Título del proyecto: ', font: fontBold },
                { text: quote.project_name || '', font: fontRegular }
            ]
        };
        // border top for the project section
        ['B','C','D','E'].forEach(col => {
            pLine1.getCell(col).border = { top: { style: 'thin', color: { argb: 'FFEAEAEA' } } };
        });

        if (quote.project_description) {
            const pLine2 = sheet.addRow([]);
            pLine2.getCell('B').value = {
                richText: [
                    { text: 'Descripción de proyecto: ', font: fontBold },
                    { text: quote.project_description, font: fontMuted }
                ]
            };
            pLine2.getCell('B').alignment = { wrapText: true, vertical: 'top' };
            pLine2.height = 30; // aprox height for description wrapping
            sheet.mergeCells(`B${pLine2.number}:E${pLine2.number}`);
        }

        sheet.addRow([]);
        sheet.addRow([]);

        // ── Table Header ──
        const extras = quote.data?.extras || [];
        const taxes = quote.data?.taxes || [];
        const visibleTaxes = showAgencyCommission ? taxes : taxes.filter((tax) => !isAgencyCommissionTax(tax));
        const extrasTotal = calculateExtrasTotal(quote.subtotal, extras);
        const preTaxTotal = quote.subtotal + extrasTotal;
        const { taxableBase } = calculateTaxSummary(preTaxTotal, taxes);
        const commissionTaxes = taxes.filter((tax) => isAgencyCommissionTax(tax));
        const regularTaxes = visibleTaxes.filter((tax) => !isAgencyCommissionTax(tax));
        const hasAgencyCommission = commissionTaxes.length > 0;
        const isClientCommissionView = hasAgencyCommission && !showAgencyCommission;
        const displayedSubtotal = isClientCommissionView ? taxableBase : quote.subtotal;
        const displayedExtras = isClientCommissionView ? [] : extras;
        const displayedCommissionTaxes = showAgencyCommission ? visibleTaxes.filter((tax) => isAgencyCommissionTax(tax)) : [];

        const tableHeader = sheet.addRow(['', 'Descripción', isClientCommissionView ? '' : 'Cant.', isClientCommissionView ? '' : 'Precio', isClientCommissionView ? '' : 'Total']);
        tableHeader.height = 20;

        ['B', 'C', 'D', 'E'].forEach(col => {
            const cell = tableHeader.getCell(col);
            cell.font = { name: 'Inter', size: 9, bold: true, color: { argb: 'FF111111' } };
            // Bottom border to separate header
            cell.border = { bottom: { style: 'medium', color: { argb: 'FF111111' } } };
            cell.alignment = { vertical: 'middle', horizontal: col === 'B' ? 'left' : (col === 'C' ? 'center' : 'right') };
        });

        // ── Loop Sections & Items ──
        const sections = quote.data?.sections || [];
        
        sections.forEach((section) => {
            sheet.addRow([]); // spacing map
            const secRow = sheet.addRow(['', section.name.toUpperCase(), '', '', '']);
            secRow.getCell(2).font = { name: 'Inter', size: 10, bold: true, color: { argb: redAccent } };
            secRow.getCell(2).alignment = { vertical: 'middle' };
            secRow.height = 25;

            const isGlobal = section.mode === 'global';
            
            section.items.forEach((item) => {
                if (isClientCommissionView) {
                    const row = sheet.addRow(['', item.name, '', '', '']);
                    const charsPerLine = 45;
                    const estimatedLines = item.name.split('\n').reduce((acc: number, line: string) => acc + Math.ceil((line.length || 1) / charsPerLine), 0);
                    row.height = Math.max(30, (estimatedLines * 14) + 20);
                    row.getCell(2).font = { name: 'Inter', size: 9, color: { argb: 'FF111111' } };
                    row.getCell(2).alignment = { vertical: 'middle', wrapText: true };
                    ['B', 'C', 'D', 'E'].forEach(col => {
                        row.getCell(col).border = { bottom: { style: 'thin', color: { argb: 'FFF5F5F5' } } };
                    });
                } else if (isGlobal) {
                    // Global mode: show item names only (no qty/price columns)
                    const row = sheet.addRow(['', item.name, '', '', '']);
                    const charsPerLine = 45;
                    const estimatedLines = item.name.split('\n').reduce((acc: number, line: string) => acc + Math.ceil((line.length || 1) / charsPerLine), 0);
                    row.height = Math.max(30, (estimatedLines * 14) + 20);
                    row.getCell(2).font = { name: 'Inter', size: 9, color: { argb: 'FF111111' } };
                    row.getCell(2).alignment = { vertical: 'middle', wrapText: true };
                    ['B', 'C', 'D', 'E'].forEach(col => {
                        row.getCell(col).border = { bottom: { style: 'thin', color: { argb: 'FFF5F5F5' } } };
                    });
                } else {
                    const row = sheet.addRow([
                        '',
                        item.name,
                        item.qty,
                        formatCurrency(item.price, cur),
                        formatCurrency(item.qty * item.price, cur)
                    ]);

                    // Expand height to not feel cramped
                    const charsPerLine = 45; // Column B width is 45
                    const estimatedLines = item.name.split('\n').reduce((acc: number, line: string) => acc + Math.ceil((line.length || 1) / charsPerLine), 0);
                    row.height = Math.max(30, (estimatedLines * 14) + 20); // 20 units padding, 14 units per line
                    
                    row.getCell(2).font = { name: 'Inter', size: 9, color: { argb: 'FF111111' } };
                    // specific fonts for numbers
                    ['C', 'D', 'E'].forEach(col => {
                        row.getCell(col).font = { name: 'Inter', size: 9, color: { argb: 'FF111111' } };
                    });

                    row.getCell(3).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                    row.getCell(4).alignment = { horizontal: 'right', vertical: 'middle', wrapText: true };
                    row.getCell(5).alignment = { horizontal: 'right', vertical: 'middle', wrapText: true };
                    row.getCell(2).alignment = { vertical: 'middle', wrapText: true };
                    
                    // subtle bottom border for items
                    ['B', 'C', 'D', 'E'].forEach(col => {
                        row.getCell(col).border = { bottom: { style: 'thin', color: { argb: 'FFF5F5F5' } } };
                    });
                }
            });

            // For global sections, add a total row with the globalPrice
            if (!isClientCommissionView && isGlobal && section.globalPrice) {
                const totalRow = sheet.addRow(['', '', '', '', formatCurrency(section.globalPrice, cur)]);
                totalRow.getCell(5).font = { name: 'Inter', size: 10, bold: true, color: { argb: 'FF111111' } };
                totalRow.getCell(5).alignment = { horizontal: 'right', vertical: 'middle' };
                totalRow.height = 25;
            }
        });

        sheet.addRow([]);
        sheet.addRow([]);

        // ── Totals Block ──
        const addSummaryRow = (label: string, value: string, isTotal = false) => {
            const r = sheet.addRow(['', '', '', label, value]);
            if (isTotal) {
                // Top border for Grand total
                ['D', 'E'].forEach(col => {
                    r.getCell(col).border = { top: { style: 'medium', color: { argb: 'FF111111' } } };
                    r.getCell(col).font = { name: 'Inter', size: 12, bold: true, color: col === 'E' ? { argb: redAccent } : { argb: 'FF111111' } };
                });
                r.height = 25;
            } else {
                r.getCell(4).font = fontMuted;
                r.getCell(5).font = fontRegular;
            }
            r.getCell(4).alignment = { horizontal: 'left', vertical: 'middle' };
            r.getCell(5).alignment = { horizontal: 'right', vertical: 'middle' };
            return r;
        };

        addSummaryRow('Subtotal', formatCurrency(displayedSubtotal, cur));

        displayedExtras.forEach((extra) => {
            const amt = extra.type === 'fixed' ? extra.value : quote.subtotal * (extra.value / 100);
            addSummaryRow(extra.name, formatCurrency(Math.abs(amt), cur));
        });

        displayedCommissionTaxes.forEach((tax) => {
            const amt = calculateTaxAmount(tax, preTaxTotal, taxableBase);
            addSummaryRow(tax.name, formatCurrency(amt, cur));
        });

        if (hasAgencyCommission && showAgencyCommission) {
            addSummaryRow('Base imponible', formatCurrency(taxableBase, cur));
        }

        regularTaxes.forEach((tax) => {
            const amt = calculateTaxAmount(tax, preTaxTotal, taxableBase);
            addSummaryRow(tax.name, formatCurrency(amt, cur));
        });

        // Small gap before general total
        const rowBeforeTot = sheet.addRow([]);
        rowBeforeTot.height = 5;

        addSummaryRow('Total general', formatCurrency(quote.total, cur), true);

        // ── Floating terms & QR ──
        sheet.addRow([]);
        sheet.addRow([]);
        const termsRow = sheet.addRow([]);
        
        // Add terms line
        ['B','C','D','E'].forEach(col => {
            termsRow.getCell(col).border = { top: { style: 'thin', color: { argb: 'FFEAEAEA' } } };
        });
        termsRow.height = 20;

        const termsContentRow = sheet.addRow([]);
        const qrRowIndex = termsContentRow.number;

        if (quote.data?.terms) {
            sheet.getCell(`B${qrRowIndex}`).value = {
                richText: [
                    { text: 'Términos y condiciones\n\n', font: { name: 'Inter', size: 9, bold: true, color: { argb: 'FF111111' } } },
                    { text: quote.data.terms, font: { name: 'Inter', size: 8, color: { argb: 'FF666666' } } }
                ]
            };
            sheet.getCell(`B${qrRowIndex}`).alignment = { wrapText: true, vertical: 'top' };
            termsContentRow.height = 80;
            sheet.mergeCells(`B${qrRowIndex}:D${qrRowIndex}`);
        }

        // Generate QR code and embed
        try {
            const qrBase64 = await generateQRDataUrl(clientUrl);
            const imageId = workbook.addImage({
                base64: qrBase64.split(',')[1] || qrBase64,
                extension: 'png',
            });
            // Place QR at bottom right roughly
            sheet.addImage(imageId, {
                tl: { col: 4, row: qrRowIndex - 1 }, // 0-based index: col 4 = E
                ext: { width: 60, height: 60 }
            });
            
            // Label for QR code (Removed text alongside QR to clean up design)
            sheet.getCell(`E${qrRowIndex}`).value = '';

        } catch (e) {
            logger.warn('Failed to embed QR code in Excel', { error: e });
        }

        sheet.addRow([]);
        sheet.addRow([]);
        
        // ── Dark footer strip ──
        const footerRow = sheet.addRow(['', 
            [
                quote.company_info?.name,
                quote.company_info?.address,
                quote.company_info?.phone,
                quote.company_info?.email
            ].filter(Boolean).join('   |   '),
            '', '', ''
        ]);
        sheet.mergeCells(`B${footerRow.number}:E${footerRow.number}`);
        footerRow.getCell(2).font = { name: 'Inter', size: 9, color: { argb: 'FFFFFFFF' } };
        footerRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF111111' } };
        footerRow.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
        footerRow.height = 35;


        // Trigger download via Blob
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Cotizacion_${quote.quote_number}.xlsx`;
        link.click();
        URL.revokeObjectURL(link.href);

    } catch (error) {
        logger.error('Error generating Excel', { error });
        throw new Error('Al generar Excel');
    }
}
