import { NotasList } from '@/app/(dashboard)/dashboard/notas-envio/_notas-list/NotasList';

export const metadata = {
    title: 'Notas de Envío - Neo Cargo',
    description: 'Historial y gestión de notas de envío',
};

export default function NotasEnvioMiniDashboardPage() {
    return (
        <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <NotasList />
        </main>
    );
}
