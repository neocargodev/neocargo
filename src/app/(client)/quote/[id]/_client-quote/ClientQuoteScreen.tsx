'use client';

import { Suspense, useEffect } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useSearchParams } from 'next/navigation';
import { useClientQuote } from './ClientQuoteScreen.logic';
import { pageVariants } from './ClientQuoteScreen.animations';
import { AccessGate } from '../_access-gate/AccessGate';
import { QuoteHeader } from '../_quote-header/QuoteHeader';
import { QuoteBody } from '../_quote-body/QuoteBody';
import { QuoteActions } from '../_quote-actions/QuoteActions';
import { QuoteCompanyInfo } from '../_quote-company/QuoteCompanyInfo';
import { isAgencyCommissionTax } from '@/lib/utils/financials';
import type { ClientQuoteScreenProps } from './ClientQuoteScreen.types';
import './ClientQuoteScreen.styles.css';

/* ── Cinematic Background ── */
const CinematicBackground = () => (
    <div className="cq-aurora">
        <div className="cq-aurora__blob cq-aurora__blob--1" />
        <div className="cq-aurora__blob cq-aurora__blob--2" />
        <div className="cq-aurora__blob cq-aurora__blob--3" />
    </div>
);

/* ── Scroll Progress ── */
const ScrollProgress = () => {
    const { scrollYProgress } = useScroll();
    const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
    const height = useTransform(smoothProgress, [0, 1], ['0%', '100%']);

    return (
        <motion.div className="cq-scroll-track">
            <motion.div className="cq-scroll-thumb" style={{ height }} />
        </motion.div>
    );
};

/* ── Inner Component (uses useSearchParams) ── */
function ClientQuoteInner({ quoteId }: ClientQuoteScreenProps) {
    const searchParams = useSearchParams();
    const viewType = searchParams.get('view') as 'agency' | 'client' | null;
    const { quote, isLoading, isVerified, verifyError, verifyCode, requiresPassword, companyInfo } = useClientQuote(quoteId);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', 'light');
        document.documentElement.style.colorScheme = 'light';
    }, []);

    // Still checking if password is needed (meta API call in progress)
    if (requiresPassword === null) {
        return (
            <div className="cq-root" data-theme="light">
                <CinematicBackground />
                <div className="cq-status">
                    <div className="cq-status__loader" />
                </div>
            </div>
        );
    }

    if (!isVerified) {
        return <AccessGate onVerify={verifyCode} isLoading={isLoading} error={verifyError} requiresPassword={requiresPassword} companyInfo={companyInfo} />;
    }

    if (!quote) {
        return (
            <div className="cq-root" data-theme="light">
                <CinematicBackground />
                <div className="cq-status">
                    <div className="cq-status__loader" />
                </div>
            </div>
        );
    }

    const sections = quote.data?.sections || [];
    const extras = quote.data?.extras || [];
    const allTaxes = quote.data?.taxes || [];

    // Filter agency commission based on view type
    // If view=client → hide agency commission taxes
    // If view=agency or no param → show all taxes
    const hasAgencyCommission = allTaxes.some((tax) => isAgencyCommissionTax(tax));
    const showAgencyCommission = viewType !== 'client';
    const isClientCommissionView = hasAgencyCommission && !showAgencyCommission;

    return (
        <div className="cq-root" data-theme="light">
            <CinematicBackground />
            <ScrollProgress />

            <div className="cq-light-section">
                <motion.main
                    variants={pageVariants}
                    initial="hidden"
                    animate="visible"
                    className="cq-main"
                    id="cq-container"
                >
                    <QuoteHeader
                        projectName={quote.project_name}
                        description={quote.description}
                        quoteNumber={quote.quote_number}
                        createdAt={quote.created_at}
                        brandName={quote.brand_name}
                        agencyName={quote.agency_name}
                        contactName={quote.contact_name}
                        shippingDate={quote.data?.shippingDate}
                        deliveryDate={quote.data?.deliveryDate}
                        shippingAddress={quote.data?.shippingAddress}
                    />
                </motion.main>
            </div>

            <div className="cq-dark-section">
                <motion.main
                    variants={pageVariants}
                    initial="hidden"
                    animate="visible"
                    className="cq-main"
                >
                    <QuoteBody sections={sections} currency={quote.currency} hideAmounts={isClientCommissionView} />

                    <QuoteActions
                        quoteId={quoteId}
                        quote={quote}
                        subtotal={quote.subtotal}
                        total={quote.total}
                        currency={quote.currency}
                        exchangeRate={quote.exchange_rate}
                        extras={extras}
                        taxes={allTaxes}
                        status={quote.status}
                        allowClientApproval={quote.data?.allowClientApproval ?? false}
                        showAgencyCommission={showAgencyCommission}
                    />
                </motion.main>

                <QuoteCompanyInfo company={quote.company_info || null} terms={quote.data?.terms || null} />
            </div>
        </div>
    );
}

/* ── Main Component (wraps with Suspense for useSearchParams) ── */
export function ClientQuoteScreen({ quoteId }: ClientQuoteScreenProps) {
    return (
        <Suspense fallback={
            <div className="cq-root" data-theme="light">
                <CinematicBackground />
                <div className="cq-status">
                    <div className="cq-status__loader" />
                </div>
            </div>
        }>
            <ClientQuoteInner quoteId={quoteId} />
        </Suspense>
    );
}

