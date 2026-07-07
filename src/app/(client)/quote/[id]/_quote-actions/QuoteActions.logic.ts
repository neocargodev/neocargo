'use client';

import { useState, useCallback } from 'react';

export function useQuoteActions(quoteId: string, initialStatus?: string) {
    const alreadyResponded = initialStatus === 'accepted' || initialStatus === 'rejected';
    const [responding, setResponding] = useState(false);
    const [responded, setResponded] = useState(alreadyResponded);
    const [responseAction, setResponseAction] = useState<string | null>(
        alreadyResponded ? initialStatus! : null
    );
    const [error, setError] = useState<string | null>(null);

    const handleRespond = useCallback(async (action: 'accepted' | 'rejected') => {
        if (responded) return; // already responded, no-op
        setResponding(true);
        setError(null);
        try {
            const storedCode = sessionStorage.getItem(`quote_code_${quoteId}`) || '';
            const res = await fetch(`/api/quotes/${quoteId}/respond`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, code: storedCode }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Error al procesar la respuesta');

            // API returns { success: true, action: 'accepted' | 'rejected' }
            setResponded(true);
            setResponseAction(data.action);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Error desconocido. Intenta de nuevo.';
            setError(message);
        } finally {
            setResponding(false);
        }
    }, [quoteId, responded]);

    return { responding, responded, responseAction, handleRespond, error };
}
