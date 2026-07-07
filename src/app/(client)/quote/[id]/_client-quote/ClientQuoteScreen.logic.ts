'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

interface ClientQuoteEntity {
    id: string;
    type: 'percentage' | 'fixed' | string;
    name: string;
    value: number;
    isAgencyCommission?: boolean;
}

interface ClientQuoteItem {
    id?: string;
    name: string;
    qty: number;
    price: number;
}

interface ClientQuoteSection {
    id?: string;
    name: string;
    mode: 'global' | 'detailed';
    globalPrice: number;
    items: ClientQuoteItem[];
}

interface ClientQuoteData {
    sections: ClientQuoteSection[];
    extras: ClientQuoteEntity[];
    taxes: ClientQuoteEntity[];
    terms?: string;
    allowClientApproval?: boolean;
    shippingDate?: string;
    deliveryDate?: string;
    shippingAddress?: {
        department: string;
        municipality: string;
        zone?: string;
        details: string;
    };
}

interface ClientQuote {
    id: string;
    status: string;
    quote_number: string;
    project_name: string;
    description?: string;
    currency: 'GTQ' | 'USD';
    exchange_rate: number;
    subtotal: number;
    total: number;
    notes?: string;
    created_at: string;
    brand_name?: string;
    agency_name?: string;
    contact_name?: string;
    company_info?: {
        name: string;
        nit: string;
        address: string;
        phone: string;
        email: string;
    };
    data?: ClientQuoteData;
    delivery_photo_url?: string | null;
}

interface VerifyQuoteResponse {
    quote?: ClientQuote;
    error?: string;
}

/** SessionStorage key helpers */
const codeKey = (id: string) => `quote_code_${id}`;
const verifiedKey = (id: string) => `quote_verified_${id}`;

export function useClientQuote(quoteId: string) {
    const [quote, setQuote] = useState<ClientQuote | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error] = useState<string | null>(null);
    const [isVerified, setIsVerified] = useState(false);
    const [verifyError, setVerifyError] = useState<string | null>(null);
    const [requiresPassword, setRequiresPassword] = useState<boolean | null>(null); // null = still checking
    const [companyInfo, setCompanyInfo] = useState<{ phone?: string; email?: string; address?: string } | null>(null);
    const initRan = useRef(false);

    const verifyCode = useCallback(async (code: string) => {
        setIsLoading(true);
        setVerifyError(null);
        try {
            const res = await fetch(`/api/quotes/${quoteId}/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code }),
            });
            const data = (await res.json()) as VerifyQuoteResponse;

            if (!res.ok) {
                setVerifyError(data.error || 'Código incorrecto');
                setIsLoading(false);
                return false;
            }

            setQuote(data.quote ?? null);
            if (data.quote?.company_info) {
                setCompanyInfo(data.quote.company_info);
            }
            setIsVerified(true);
            // Store code in sessionStorage so the client can respond and
            // auto-verify on page reload without re-entering the code.
            sessionStorage.setItem(verifiedKey(quoteId), 'true');
            sessionStorage.setItem(codeKey(quoteId), code);
            setIsLoading(false);
            return true;
        } catch {
            setVerifyError('Error al verificar el código');
            setIsLoading(false);
            return false;
        }
    }, [quoteId]);

    // Single init effect: check meta + auto-verify in one coordinated flow
    useEffect(() => {
        if (initRan.current) return;
        initRan.current = true;

        async function init() {
            // 1. Check if password is required
            let needsPassword = true;
            try {
                const res = await fetch(`/api/quotes/${quoteId}/meta`);
                const data: { hasAccessCode?: boolean; company_info?: any } = await res.json();
                needsPassword = data.hasAccessCode !== false;
                setRequiresPassword(needsPassword);
                if (data.company_info) {
                    setCompanyInfo(data.company_info);
                }
            } catch {
                setRequiresPassword(true);
                return;
            }

            // 2. Auto-verify: if no password required, verify immediately.
            // If cached code exists, also auto-verify.
            const cachedCode = sessionStorage.getItem(codeKey(quoteId));

            if (!needsPassword) {
                // No password → auto-verify directly, skip gate entirely
                await verifyCode('');
                return;
            }

            if (cachedCode !== null) {
                const ok = await verifyCode(cachedCode);
                if (!ok) {
                    // Cached code was invalid, clear it
                    sessionStorage.removeItem(codeKey(quoteId));
                    sessionStorage.removeItem(verifiedKey(quoteId));
                    setVerifyError(null);
                }
            }
        }

        init();
    }, [quoteId, verifyCode]);

    return { quote, isLoading, error, isVerified, verifyError, verifyCode, requiresPassword, companyInfo };
}
