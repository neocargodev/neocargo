import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
            <h2 className="text-4xl font-bold mb-4">404 - Página no encontrada</h2>
            <p className="text-muted-foreground mb-8">Lo sentimos, la página que buscas no existe.</p>
            <Link
                href="/dashboard"
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
                Volver al Dashboard
            </Link>
        </div>
    );
}
