'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log to Sentry
        Sentry.captureException(error);

        // Structured error logging for global uncaught errors
        const structured = {
            level: 'error',
            message: error.message,
            timestamp: new Date().toISOString(),
            digest: error.digest,
            stack: error.stack,
        };
        console.error(JSON.stringify(structured));
    }, [error]);

    return (
        <html lang="es">
            <body>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    textAlign: 'center',
                    padding: '1rem',
                    fontFamily: 'system-ui, sans-serif',
                }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                        ¡Ups! Algo salió mal
                    </h2>
                    <p style={{ marginBottom: '2rem', color: '#666' }}>
                        Ha ocurrido un error inesperado.
                    </p>
                    <button
                        onClick={() => reset()}
                        style={{
                            padding: '0.75rem 1.5rem',
                            backgroundColor: '#000',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '0.5rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                        }}
                    >
                        Intentar de nuevo
                    </button>
                </div>
            </body>
        </html>
    );
}
