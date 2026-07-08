import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Cotización - Neo Cargo',
    description: 'Vista de cotización para el cliente',
    icons: {
        icon: '/images/neo-cargo-isotipo-bg.jpg',
        shortcut: '/images/neo-cargo-isotipo-bg.jpg',
        apple: '/images/neo-cargo-isotipo-bg.jpg',
    },
    openGraph: {
        title: 'Cotización - Neo Cargo',
        description: 'Vista de cotización para el cliente',
        images: [
            {
                url: '/images/OG Image_01.jpg',
                width: 1200,
                height: 630,
                alt: 'Cotización - Neo Cargo',
            },
        ],
    },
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
