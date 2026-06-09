'use client';

import { useEffect } from 'react';
import { logger } from '@/lib/logger';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        logger.error('Unhandled route error', {
            error,
            digest: error.digest,
            boundary: 'error.tsx',
        });
    }, [error]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
            <h2 className="text-4xl font-bold mb-4">¡Ups! Algo salió mal</h2>
            <p className="text-muted-foreground mb-8">Ha ocurrido un error inesperado.</p>
            <button
                onClick={() => reset()}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
                Intentar de nuevo
            </button>
        </div>
    );
}
