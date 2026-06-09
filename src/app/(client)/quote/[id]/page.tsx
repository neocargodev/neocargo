import { ClientQuoteScreen } from './_client-quote/ClientQuoteScreen';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ClientQuotePage({ params }: PageProps) {
    const { id } = await params;
    return <ClientQuoteScreen quoteId={id} />;
}
