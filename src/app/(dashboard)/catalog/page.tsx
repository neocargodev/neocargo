import { CatalogScreen } from './_catalog/CatalogScreen';
import { PageTransition } from '@/components/ui/page-transition';
import './CatalogPage.styles.css';

export default function CatalogPage() {
    return (
        <PageTransition>
            <div className="catalog-page-screen">
                <main className="catalog-page-main">
                    <section className="catalog-page-content-wrap">
                        <CatalogScreen />
                    </section>
                </main>
            </div>
        </PageTransition>
    );
}
