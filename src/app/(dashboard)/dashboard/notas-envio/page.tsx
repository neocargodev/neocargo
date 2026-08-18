import { NotasList } from './_notas-list/NotasList';
import { PageTransition } from '@/components/ui/page-transition';
import './NotasEnvioPage.styles.css';

export default function NotasEnvioPage() {
    return (
        <PageTransition>
            <div className="notas-envio-screen">
                <main className="notas-envio-main">
                    <section className="notas-envio-content-wrap">
                        <NotasList />
                    </section>
                </main>
            </div>
        </PageTransition>
    );
}
