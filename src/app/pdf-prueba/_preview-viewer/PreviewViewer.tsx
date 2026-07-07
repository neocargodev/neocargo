'use client';

import dynamic from 'next/dynamic';
import { PdfQuote, PdfQuoteData } from '@/features/quotes/components/pdf-quote/PdfQuote';
import './PreviewViewer.styles.css';

const PDFViewer = dynamic(
    () => import('@react-pdf/renderer').then(mod => mod.PDFViewer),
    { ssr: false }
);

const MOCK_QUOTE: PdfQuoteData = {
    quote_number: 'COT-2026-001',
    project_name: 'Campaña Digital Verano 2026 — Spot Televisivo + Redes',
    project_description: 'Producción integral de spot publicitario de 30" y 15" para televisión abierta y adaptaciones para redes sociales (Instagram Reels, TikTok, YouTube Shorts). Incluye pre-producción, 2 días de rodaje en locación y post-producción completa.',
    created_at: new Date().toISOString(),
    currency: 'GTQ',
    subtotal: 89750,
    total: 100520,
    brand_name: 'Cervecería Nacional',
    agency_name: 'Grey Guatemala',
    contact_name: 'María Fernanda López',
    company_info: {
        name: 'Neo Cargo',
        address: 'Ciudad de Guatemala',
        phone: '+502 9999 - 9999',
        email: 'info@transneocargo.com',
        logoUrl: '/images/neo-cargo-logo.png'
    },
    data: {
        sections: [
            {
                id: 'sec1',
                name: 'Pre-Producción',
                mode: 'detailed',
                globalPrice: 0,
                items: [
                    { id: 'i01', name: 'Dirección creativa y concepto visual', qty: 1, unit: 'unidad', price: 5000 },
                    { id: 'i02', name: 'Scouting de locaciones', qty: 2, unit: 'día', price: 1500 },
                    { id: 'i03', name: 'Casting y selección de talento', qty: 4, unit: 'hora', price: 800 },
                    { id: 'i04', name: 'Storyboard y shot list', qty: 1, unit: 'unidad', price: 2500 },
                    { id: 'i05', name: 'Coordinación logística general', qty: 3, unit: 'día', price: 1200 },
                ]
            },
            {
                id: 'sec2',
                name: 'Producción - Rodaje',
                mode: 'detailed',
                globalPrice: 0,
                items: [
                    { id: 'i06', name: 'Día de rodaje formato cine (RED Komodo)', qty: 2, unit: 'día', price: 8000 },
                    { id: 'i07', name: 'Director de fotografía', qty: 2, unit: 'día', price: 3500 },
                    { id: 'i08', name: 'Operador de cámara B', qty: 2, unit: 'día', price: 2000 },
                    { id: 'i09', name: 'Iluminación y Grip especializado', qty: 2, unit: 'día', price: 1500 },
                    { id: 'i10', name: 'Sonido directo 4 canales', qty: 2, unit: 'día', price: 1200 },
                    { id: 'i11', name: 'Maquillaje y estilismo', qty: 8, unit: 'hora', price: 450 },
                    { id: 'i12', name: 'Catering para crew (15 personas)', qty: 2, unit: 'día', price: 1800 },
                    { id: 'i13', name: 'Transporte y movilización de equipo', qty: 1, unit: 'unidad', price: 2500 },
                ]
            },
            {
                id: 'sec3',
                name: 'Post-Producción',
                mode: 'detailed',
                globalPrice: 0,
                items: [
                    { id: 'i14', name: 'Edición offline y montaje narrativo', qty: 1, unit: 'unidad', price: 6000 },
                    { id: 'i15', name: 'Color Grading & Masterización 4K', qty: 1, unit: 'unidad', price: 3500 },
                    { id: 'i16', name: 'Diseño sonoro y mezcla final', qty: 12, unit: 'hora', price: 350 },
                    { id: 'i17', name: 'Motion graphics y títulos animados', qty: 1, unit: 'unidad', price: 4000 },
                    { id: 'i18', name: 'Adaptaciones para redes sociales (3 formatos)', qty: 1, unit: 'unidad', price: 2500 },
                    { id: 'i19', name: 'Entrega masters en formatos broadcast + digital', qty: 1, unit: 'unidad', price: 800 },
                ]
            }
        ],
        extras: [],
        taxes: [
            { id: 'tax1', name: 'IVA', type: 'percentage', value: 12, isAgencyCommission: false }
        ],
        terms: 'Este presupuesto tiene una validez de 15 días. No incluye cancelaciones por eventos políticos, climatológicos o de sanidad, las cuales generarán gastos adicionales que serán asumidos por el cliente.\n\nLa cancelación después de la aprobación implica el pago de al menos el 30% del monto presupuestado.\n\nCualquier concepto no descrito en esta cotización se cobrará por separado. Se requiere la orden de producción una vez aprobado el proyecto.'
    }
};

export function PreviewViewer() {
    return (
        <div className="pdf-preview-container">
            <PDFViewer className="pdf-viewer-frame">
                <PdfQuote quote={MOCK_QUOTE} qrBase64="" />
            </PDFViewer>
        </div>
    );
}
