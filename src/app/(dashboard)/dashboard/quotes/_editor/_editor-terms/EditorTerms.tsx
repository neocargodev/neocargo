import type { EditorTermsProps } from './EditorTerms.types';
import './EditorTerms.styles.css';

export function EditorTerms({ terms, readOnly = false, onTermsChange }: EditorTermsProps) {
    return (
        <div className="editor-terms quote-card">
            <div className="editor-terms__header">
                <h3 className="editor-terms__title">Términos y Condiciones</h3>
            </div>

            {readOnly ? (
                <p className="editor-terms__text">{terms || 'Sin términos definidos.'}</p>
            ) : (
                <textarea
                    className="editor-terms__textarea"
                    value={terms}
                    onChange={(e) => onTermsChange(e.target.value)}
                    placeholder="Escribe los términos y condiciones de esta cotización..."
                    rows={6}
                />
            )}
        </div>
    );
}
