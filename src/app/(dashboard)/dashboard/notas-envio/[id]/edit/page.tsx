import { Suspense } from 'react';
import { PageTransition } from '@/components/ui/page-transition';
import { DeliveryForm } from '@/app/(envios)/notas-envio/nueva/_delivery-form/DeliveryForm';
import './EditNotaEnvioPage.styles.css';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function EditNotaEnvioPage({ params }: PageProps) {
    const { id } = await params;

    return (
        <PageTransition>
            <div className="edit-nota-envio-screen">
                <Suspense fallback={<div className="edit-nota-loading">Cargando nota de envío...</div>}>
                    <DeliveryForm noteId={id} mode="admin" />
                </Suspense>
            </div>
        </PageTransition>
    );
}
