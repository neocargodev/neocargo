import { Suspense } from 'react';
import { QuoteEditorScreen } from '../_editor/QuoteEditorScreen';

export default function NewQuotePage() {
    return (
        <Suspense>
            <QuoteEditorScreen />
        </Suspense>
    );
}
