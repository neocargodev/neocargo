import { useState } from 'react';
import { useTemplates } from '@/features/templates/useTemplates';
import { toTitleCase } from '@/lib/utils';

export function useTemplatesScreen() {
    const { templates: dbTemplates, deleteTemplate: deleteTemplateDb } = useTemplates();
    const [searchQuery, setSearchQuery] = useState('');

    const templates = dbTemplates.map((template) => ({
        id: template.id,
        name: toTitleCase(template.name),
        icon: template.data?.meta?.icon || '📝',
        description: template.description || '',
        categories: template.data?.meta?.categories || [],
        usageCount: template.data?.meta?.usageCount || 0,
        created_at: template.created_at,
    }));

    const filtered = templates.filter((t) =>
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.categories.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const deleteTemplate = async (id: string) => {
        await deleteTemplateDb(id);
    };

    return {
        templates: filtered,
        searchQuery,
        setSearchQuery,
        deleteTemplate,
    };
}
