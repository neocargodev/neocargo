'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Download } from 'lucide-react';
import { generateQRDataUrl } from '@/lib/utils/qrcode';
import { logger } from '@/lib/logger';
import { PdfQuote } from '@/features/quotes/components/pdf-quote/PdfQuote';
import type { PdfQuoteData } from '@/features/quotes/components/pdf-quote/PdfQuote';

// Dynamically import PDFDownloadLink to prevent SSR issues with @react-pdf/renderer
const PDFDownloadLink = dynamic(
    () => import('@react-pdf/renderer').then(mod => mod.PDFDownloadLink),
    { ssr: false }
);

export const ExportButtons = ({ quote, showAgencyCommission = false }: { quote: PdfQuoteData; showAgencyCommission?: boolean }) => {
    const [qrBase64, setQrBase64] = useState<string>('');

    useEffect(() => {
        const url = window.location.href;
        generateQRDataUrl(url).then(setQrBase64).catch(err => {
            logger.warn('Failed to pre-generate QR for export', { error: err });
        });
    }, []);

    return (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mt-16 mb-8 group/exports">
            {qrBase64 && (
                <PDFDownloadLink
                    document={<PdfQuote quote={quote} qrBase64={qrBase64} showAgencyCommission={showAgencyCommission} />}
                    fileName={`Cotizacion_${quote.quote_number}.pdf`}
                    className="cq-btn cq-btn--primary flex items-center justify-center gap-2.5 text-sm w-full sm:w-auto hover:scale-110 transition-all duration-300"
                >
                    {({ loading }: { loading: boolean }) => (
                        <>
                            <Download className="w-4 h-4" />
                            <span className="tracking-widest uppercase text-sm font-black">{loading ? 'generando...' : 'descargar pdf'}</span>
                        </>
                    )}
                </PDFDownloadLink>
            )}
        </div>
    );
};
