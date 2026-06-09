'use client';

import { Suspense } from 'react';
import { TemplateEditorScreen } from '../_editor/TemplateEditorScreen';

export default function NewTemplatePage() {
    return (
        <Suspense>
            <TemplateEditorScreen />
        </Suspense>
    );
}
