// jsPDF and html2canvas are loaded lazily to keep the main bundle small.
// They are only fetched when the user actually triggers a PDF download.
import { logger } from '@/lib/logger';

/**
 * Detects the effective background color of the element or its ancestors.
 * Falls back to '#ffffff' if nothing is found.
 */
function getEffectiveBackground(el: HTMLElement): string {
    let current: HTMLElement | null = el;
    while (current) {
        const bg = getComputedStyle(current).backgroundColor;
        // Skip transparent / rgba(0,0,0,0)
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
            return bg;
        }
        current = current.parentElement;
    }
    return '#ffffff';
}

export async function generateQuotePDF(elementId: string, fileName: string) {
    const element = document.getElementById(elementId);
    if (!element) {
        throw new Error('Element not found');
    }

    try {
        // Lazy-load heavy PDF/canvas libraries on demand
        const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
            import('jspdf'),
            import('html2canvas'),
        ]);

        // Detect the real background color (supports dark-mode views)
        const detectedBg = getEffectiveBackground(element);

        // Temporarily expand the element so html2canvas captures EVERYTHING
        // (some containers have overflow:hidden or max-height constraints)
        const originalOverflow = element.style.overflow;
        const originalMaxHeight = element.style.maxHeight;
        element.style.overflow = 'visible';
        element.style.maxHeight = 'none';

        // Create canvas from the element
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: detectedBg,
            // Ensure the full scroll height is captured
            windowHeight: element.scrollHeight,
            height: element.scrollHeight,
            scrollY: -window.scrollY,
        });

        // Restore original styles
        element.style.overflow = originalOverflow;
        element.style.maxHeight = originalMaxHeight;

        const imgData = canvas.toDataURL('image/png');

        // PDF configuration (A4)
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const imgProps = pdf.getImageProperties(imgData);
        const imgScaledHeight = (imgProps.height * pageWidth) / imgProps.width;

        // ── Multi-page support ──
        // Slice the single tall canvas image across as many PDF pages as needed
        if (imgScaledHeight <= pageHeight) {
            // Fits on one page
            pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, imgScaledHeight);
        } else {
            const totalPages = Math.ceil(imgScaledHeight / pageHeight);

            for (let page = 0; page < totalPages; page++) {
                if (page > 0) pdf.addPage();

                // We draw the full-width image offset upward so the correct
                // slice of the image appears on each page.
                const yOffset = -(page * pageHeight);
                pdf.addImage(imgData, 'PNG', 0, yOffset, pageWidth, imgScaledHeight);
            }
        }

        pdf.save(`${fileName}.pdf`);
    } catch (error) {
        logger.error('Error generating PDF', { error });
        throw error;
    }
}
