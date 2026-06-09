import type { EditorFooterProps } from './EditorFooter.types';
import './EditorFooter.styles.css';

export function EditorFooter({ terms, readOnly, onTermsChange }: EditorFooterProps) {
    return (
        <div className="editor-footer">
            <h3 className="editor-footer__title">Términos y Condiciones</h3>

            {readOnly ? (
                <div className="editor-footer__terms-text">
                    {terms || 'Sin términos definidos.'}
                </div>
            ) : (
                <textarea
                    className="editor-footer__textarea"
                    value={terms || ''}
                    onChange={(e) => onTermsChange(e.target.value)}
                    placeholder="Escribe los términos y condiciones de esta cotización..."
                    rows={6}
                />
            )}
        </div>
    );
}
