import { useState } from 'react';
import { Modal } from '@/components/ui/modal/Modal';
import { showToast } from '@/components/ui/toast/Toast';
import './ShareQuoteModal.styles.css';

interface ShareQuoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** The original built message ready to be edited */
    defaultMessage: string;
    /** The quote URL to be displayed as a clickable link */
    shareUrl?: string;
    /** Fired when the user successfully copies the message */
    onCopy?: () => void;
}

export function ShareQuoteModal({
    isOpen,
    onClose,
    defaultMessage,
    shareUrl,
    onCopy,
}: ShareQuoteModalProps) {
    const [message, setMessage] = useState(defaultMessage);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(message);
            showToast('success', 'Mensaje copiado al portapapeles');
            onCopy?.();
        } catch {
            showToast('error', 'Error al copiar el mensaje');
        }
    };

    // Reserved for future WhatsApp integration
    const _handleWhatsApp = () => {
        const encoded = encodeURIComponent(message);
        window.open(`https://api.whatsapp.com/send/?text=${encoded}`, '_blank');
    };
    void _handleWhatsApp;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Compartir Cotización"
            description="Revisa el mensaje antes de copiarlo. Puedes editarlo aquí."
            maxWidth="540px"
            primaryActionLabel="Copiar mensaje"
            onPrimaryAction={handleCopy}
        >
            <div className="share-quote-modal">
                {shareUrl && (
                    <div className="share-quote-modal__link-section">
                        <span className="share-quote-modal__link-label">Enlace de la cotización (clic para abrir):</span>
                        <a
                            href={shareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="share-quote-modal__link"
                        >
                            {shareUrl}
                        </a>
                    </div>
                )}

                <div className="share-quote-modal__textarea-wrap">
                    <textarea
                        className="share-quote-modal__textarea"
                        value={message || defaultMessage}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={10}
                        spellCheck={false}
                    />
                </div>

            </div>
        </Modal>
    );
}
