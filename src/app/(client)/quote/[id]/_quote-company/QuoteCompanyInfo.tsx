import Image from 'next/image';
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
    const termsParagraphs = terms ? terms.split(/\r?\n\n|\r?\n/).filter(p => p.trim() !== '') : [];

    // Extract values dynamically from company settings
    const phone = company?.phone?.trim() || '';
    const email = company?.email?.trim() || '';
    const address = company?.address?.trim() || '';

    const hasContacts = !!(phone || email || address);

    return (
        <footer className="cq-corporate-footer">
            <div className="cq-corporate-footer__inner">
                {/* ── Top Section: Terms and Conditions ── */}
                {termsParagraphs.length > 0 && (
                    <div className="cq-corporate-footer__terms">
                        <h3 className="cq-corporate-footer__terms-title">Términos y Condiciones</h3>
                        <div className="cq-corporate-footer__terms-content">
                            {termsParagraphs.map((paragraph, index) => (
                                <p key={index} className="cq-corporate-footer__terms-paragraph">
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                    </div>
                )}

                {/* Divider */}
                {termsParagraphs.length > 0 && <div className="cq-corporate-footer__divider" />}

                {/* ── Bottom Section: Logo (Left) and Contacts (Right) ── */}
                <div className="cq-corporate-footer__bottom">
                    {/* Logo (Bottom Left) */}
                    <div className="cq-corporate-footer__logo">
                        <Image
                            src="/images/neo-cargo-logo.svg"
                            alt="NeoCargo"
                            width={220}
                            height={72}
                            className="cq-corporate-footer__logo-img"
                        />
                    </div>

                    {/* Contacts (Right) — only rendered if at least one field is not empty */}
                    {hasContacts && (
                        <div className="cq-corporate-footer__contacts">
                            {phone && (
                                <div className="cq-corporate-footer__contact-item">
                                    <svg className="cq-corporate-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                    </svg>
                                    <span className="cq-corporate-footer__contact-text">{phone}</span>
                                </div>
                            )}
                            {email && (
                                <div className="cq-corporate-footer__contact-item">
                                    <svg className="cq-corporate-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="2" y="4" width="20" height="16" rx="2" />
                                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                    </svg>
                                    <span className="cq-corporate-footer__contact-text">{email}</span>
                                </div>
                            )}
                            {address && (
                                <div className="cq-corporate-footer__contact-item">
                                    <svg className="cq-corporate-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                        <circle cx="12" cy="10" r="3" />
                                    </svg>
                                    <span className="cq-corporate-footer__contact-text">{address}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </footer>
    );
}
