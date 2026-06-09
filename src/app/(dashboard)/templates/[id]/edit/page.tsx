'use client';

import { use, Suspense } from 'react';
import { TemplateEditorScreen } from '../../_editor/TemplateEditorScreen';

export default function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return (
        <Suspense>
            <TemplateEditorScreen templateId={id} />
        </Suspense>
    );
}
