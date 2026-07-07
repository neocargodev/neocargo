'use client';

import {
    Pencil,
    Trash2,
    Play,
    Clapperboard,
    Palette,
    Settings,
    FileText,
    Camera,
    Music,
    Award,
    LucideIcon
} from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state/EmptyState';
import { showToast } from '@/components/ui/toast/Toast';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { Card } from '@/components/ui/card/Card';
import { SearchBar } from '@/components/ui/input/SearchBar/SearchBar';
import { AddQuoteButton } from '@/components/ui/button/AddQuoteButton/AddQuoteButton';
import { useTemplatesScreen } from './TemplatesScreen.logic';
import type { Template } from './TemplatesScreen.types';
import { cn } from '@/lib/utils/cn';
import './TemplatesScreen.styles.css';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const TEMPLATE_ICON_MAP: Record<string, LucideIcon> = {
    production: Clapperboard,
    creative: Palette,
    tech: Settings,
    admin: FileText,
    video: Camera,
    audio: Music,
    special: Award,
};

function TemplateCard({
    template,
    onEdit,
    onDelete,
    onUse
}: {
    template: Template;
    onEdit: (t: Template) => void;
    onDelete: (id: string) => void;
    onUse: (t: Template) => void;
}) {
    const Icon = TEMPLATE_ICON_MAP[template.icon] || null;
    const color = template.color || 'blue';

    return (
        <div className="template-card">
            <div className="template-card__header">
                <div className={cn(
                    "template-card__icon-wrap",
                    !Icon ? "template-card__icon-wrap--emoji" : `template-card__icon-wrap--${color}`
                )}>
                    {Icon ? <Icon size={20} /> : <span>{template.icon}</span>}
                </div>
                <span className="template-card__name">{template.name}</span>
            </div>
            <p className="template-card__desc">{template.description}</p>
            <div className="template-card__categories">
                {template.categories.map((cat) => (
                    <span key={cat} className="template-card__tag">{cat}</span>
                ))}
            </div>
            <p className="template-card__usage">
                Usado {template.usageCount} {template.usageCount === 1 ? 'vez' : 'veces'}
            </p>
            <div className="template-card__actions">
                <button className="template-card__use-btn" onClick={() => onUse(template)}>
                    <Play size={14} />
                    Usar template
                </button>
                <div className="template-card__icon-actions">
                    <button
                        className="template-card__icon-btn"
                        aria-label="Editar"
                        title="Editar"
                        onClick={() => onEdit(template)}
                    >
                        <Pencil size={14} />
                    </button>
                    <button
                        className="template-card__icon-btn template-card__icon-btn--danger"
                        aria-label="Eliminar"
                        title="Eliminar"
                        onClick={() => onDelete(template.id)}
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export function TemplatesScreen() {
    const router = useRouter();
    const {
        templates,
        searchQuery,
        setSearchQuery,
        deleteTemplate
    } = useTemplatesScreen();

    const [deleteId, setDeleteId] = useState<string | null>(null);

    const handleUse = (template: Template) => {
        showToast('success', `Cargando template: ${template.name}`);
        router.push(`/dashboard/quotes/new?templateId=${template.id}`);
    };

    const startEdit = (t: Template) => {
        router.push(`/templates/${t.id}/edit`);
    };

    const handleDeleteConfirm = async () => {
        if (!deleteId) return;
        await deleteTemplate(deleteId);
        setDeleteId(null);
        showToast('success', 'Template eliminado');
    };

    return (
        <div className="templates-screen">
            <main className="templates-main">
                <section className="templates-content-wrap">
                    <div className="templates-list-filters">
                        <div className="templates-filters-left">
                            <SearchBar
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar por nombre o categoría..."
                                variant="secondary"
                                width={280}
                            />
                            <AddQuoteButton
                                onClick={() => router.push('/templates/new')}
                                label="Nuevo Template"
                                variant="secondary"
                                className="templates-add-btn"
                            />
                        </div>
                    </div>

                    {templates.length === 0 ? (
                        <Card className="templates-list-container">
                            <EmptyState
                                icon={Play}
                                title={searchQuery ? "Sin resultados" : "Sin templates"}
                                description={searchQuery ? "No hay templates que coincidan con tu búsqueda." : "Crea tu primer template para agilizar la creación de cotizaciones."}
                                actionLabel={searchQuery ? "Ver todos" : "Crear template"}
                                onAction={() => searchQuery ? setSearchQuery('') : router.push('/templates/new')}
                            />
                        </Card>
                    ) : (
                        <Card className="templates-list-container">
                            <div className="templates-grid">
                                {templates.map((t) => (
                                    <TemplateCard
                                        key={t.id}
                                        template={t}
                                        onEdit={startEdit}
                                        onDelete={(id) => setDeleteId(id)}
                                        onUse={handleUse}
                                    />
                                ))}
                            </div>
                        </Card>
                    )}
                </section>
            </main>

            <ConfirmDialog
                open={!!deleteId}
                title="Eliminar Template"
                message="¿Estás seguro de eliminar este template? Esta acción no se puede deshacer."
                confirmLabel="Eliminar"
                cancelLabel="Cancelar"
                destructive
                onConfirm={handleDeleteConfirm}
                onCancel={() => setDeleteId(null)}
            />
        </div >
    );
}
