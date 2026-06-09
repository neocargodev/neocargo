import { EntityDetailScreen } from './_entity-detail/EntityDetailScreen';

interface PageProps {
    params: Promise<{
        type: string;
        id: string;
    }>;
}

export default async function EntityDetailPage({ params }: PageProps) {
    const { type, id } = await params;

    // Validar que el type es válido
    const validTypes = ['brand', 'agency', 'contact'];
    if (!validTypes.includes(type)) {
        return <div>Tipo de entidad no válido</div>;
    }

    return <EntityDetailScreen type={type as 'brand' | 'agency' | 'contact'} entityId={id} />;
}
