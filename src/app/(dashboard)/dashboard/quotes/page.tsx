import { QuotesList } from '@/features/quotes/components/quotes-list/QuotesList';
import { PageTransition } from '@/components/ui/page-transition';
import './QuotesPage.styles.css';

export default function QuotesPage() {
    return (
        <PageTransition>
            <div className="quotes-screen">
                <main className="quotes-main">
                    <section className="quotes-content-wrap">
                        <QuotesList />
                    </section>
                </main>
            </div>
        </PageTransition>
    );
}
