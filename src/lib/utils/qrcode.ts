import QRCode from 'qrcode';
import { logger } from '@/lib/logger';

/**
 * Generates a base64 Data URI string of a QR Code for a given text/URL.
 * This QR code is infinite (standard data encoding).
 */
export async function generateQRDataUrl(text: string): Promise<string> {
    try {
        // Red color for the dark part of the QR code to align with the "red accents" requirement,
        // or just keep it standard black for best scanning.
        // Given formal requirements, standard black on white is usually best for QR, 
        // but let's stick to standard black.
        const dataUrl = await QRCode.toDataURL(text, {
            errorCorrectionLevel: 'H',
            margin: 1,
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });
        return dataUrl;
    } catch (error) {
        logger.error('Error generating QR Code:', { error });
        throw new Error('Failed to generate QR Code');
    }
}
