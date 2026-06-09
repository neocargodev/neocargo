import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Cotización - Mac EstudiOS',
    description: 'Vista de cotización para el cliente',
};

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div data-theme="dark">
            {children}
        </div>
    );
}
