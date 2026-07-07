'use client';

import { Suspense } from 'react';
import { TrashScreen } from './_trash/TrashScreen';

export default function TrashQuotesPage() {
    return (
        <Suspense>
            <TrashScreen />
        </Suspense>
    );
}
