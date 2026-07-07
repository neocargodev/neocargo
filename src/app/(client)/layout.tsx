import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Cotización - Neo Cargo',
    description: 'Vista de cotización para el cliente',
};

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div>
            {children}
        </div>
    );
}
