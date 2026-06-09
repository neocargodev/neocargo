import { Suspense } from 'react';
import { QuoteEditorScreen } from '../_editor/QuoteEditorScreen';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ViewQuotePage({ params }: PageProps) {
    const { id } = await params;
    return (
        <Suspense>
            <QuoteEditorScreen quoteId={id} readOnly />
        </Suspense>
    );
}
