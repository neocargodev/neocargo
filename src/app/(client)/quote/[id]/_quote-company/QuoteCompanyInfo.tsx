import { SpotlightCard } from '@/components/ui/spotlight-card/SpotlightCard';
import './QuoteCompanyInfo.styles.css';

interface QuoteCompanyInfoProps {
    company: {
        name: string;
        nit: string;
        address: string;
        phone: string;
        email: string;
    } | null;
    terms?: string | null;
}
export function QuoteCompanyInfo({ company, terms }: QuoteCompanyInfoProps) {
    if (!company && !terms) return null;

    // Split terms into paragraphs for better readability if they have line breaks
    const termsParagraphs = terms ? terms.split(/\r?\n\n|\r?\n/).filter(p => p.trim() !== '') : [];

    return (
        <SpotlightCard className="cq-footer-section" noPadding>
            <div className="cq-footer-section__inner">
                <div className="cq-footer-section__grid">

                    {/* Left Column: Terms and Conditions */}
                    <div className="cq-footer-terms">
                        {termsParagraphs.length > 0 && (
                            <>
                                <h3 className="cq-footer-terms__title">Términos y Condiciones</h3>
                                <div className="cq-footer-terms__content">
                                    {termsParagraphs.map((paragraph, index) => (
                                        <p key={index} className="cq-footer-terms__paragraph">
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Right Column: Company Info */}
                    <div className="cq-footer-company">
                        {company && (
                            <>
                                <h3 className="cq-footer-company__title">Contacto</h3>
                                <div className="cq-footer-company__content">
                                    {company.name && (
                                        <p className="cq-footer-company__paragraph" style={{ fontWeight: 'bold', color: '#ffffff' }}>
                                            {company.name}
                                        </p>
                                    )}
                                    {company.address && (
                                        <p className="cq-footer-company__paragraph">
                                            {company.address}
                                        </p>
                                    )}
                                    {company.phone && (
                                        <p className="cq-footer-company__paragraph">
                                            {company.phone}
                                        </p>
                                    )}
                                    {company.email && (
                                        <p className="cq-footer-company__paragraph">
                                            {company.email}
                                        </p>
                                    )}
                                    {company.nit && (
                                        <p className="cq-footer-company__paragraph">
                                            NIT: {company.nit}
                                        </p>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Huge Background Typography - Infinite Marquee */}
            <div className="cq-footer-huge-text" aria-hidden="true">
                <div className="cq-footer-huge-text__track">
                    <span className="cq-footer-huge-text__item">MAC ESTUDIOS</span>
                    <span className="cq-footer-huge-text__item">MAC ESTUDIOS</span>
                    <span className="cq-footer-huge-text__item">MAC ESTUDIOS</span>
                    <span className="cq-footer-huge-text__item">MAC ESTUDIOS</span>
                    <span className="cq-footer-huge-text__item">MAC ESTUDIOS</span>
                    <span className="cq-footer-huge-text__item">MAC ESTUDIOS</span>
                </div>
            </div>
        </SpotlightCard>
    );
}
