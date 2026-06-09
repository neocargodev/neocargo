'use client';

import { useRef } from 'react';
import { useState } from 'react';
import { PageTransition, PageTransitionRef } from '@/components/ui/page-transition';
import { DirectoryList } from '@/features/directory';
import type { DirectoryItem } from '@/features/directory/useDirectory';
import { useDirectoryMutations } from '@/features/directory/useDirectoryMutations';
import { DirectoryFormModal } from '@/features/directory/components/DirectoryFormModal/DirectoryFormModal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { useDirectoryScreenLogic } from './DirectoryScreen.logic';
import './DirectoryScreen.styles.css';

/**
 * DirectoryScreen template — renders the directory list with search and segment filter.
 */
export function DirectoryScreen() {
    const transitionRef = useRef<PageTransitionRef>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<DirectoryItem | null>(null);
    const [deletingItem, setDeletingItem] = useState<DirectoryItem | null>(null);
    const {
        search,
        setSearch,
        activeSegment,
        handleSegmentChange,
        items,
        isLoading,
        error,
        refresh,
    } = useDirectoryScreenLogic();

    const { createEntity, updateEntity, deleteEntity } = useDirectoryMutations(() => {
        refresh();
        setModalOpen(false);
        setEditingItem(null);
    });

    const handleAdd = () => {
        setEditingItem(null);
        setModalOpen(true);
    };

    const handleEdit = (item: DirectoryItem) => {
        setEditingItem(item);
        setModalOpen(true);
    };

    const handleDelete = (item: DirectoryItem) => {
        setDeletingItem(item);
    };

    const handleDeleteConfirm = async () => {
        if (!deletingItem) return;
        await deleteEntity(deletingItem.type, deletingItem.id);
        setDeletingItem(null);
        refresh();
    };

    const handleSubmit = async (payload: {
        type: 'agencia' | 'marca' | 'contacto';
        name: string;
        email?: string;
        phone?: string;
        address?: string;
    }) => {
        if (editingItem) {
            await updateEntity(editingItem.type, editingItem.id, payload);
            return;
        }
        await createEntity(payload.type, payload);
    };

    return (
        <PageTransition ref={transitionRef}>
            <div className="directory-screen">
                <main className="directory-main">
                    <section className="directory-content-wrap">
                        <DirectoryList
                            items={items}
                            isLoading={isLoading}
                            error={error}
                            activeSegment={activeSegment}
                            onSegmentChange={handleSegmentChange}
                            search={search}
                            onSearchChange={(e) => setSearch(e.target.value)}
                            onAdd={handleAdd}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    </section>
                </main>

                <DirectoryFormModal
                    key={`${editingItem?.id ?? 'new'}-${editingItem ? 'edit' : 'create'}-${modalOpen ? 'open' : 'closed'}`}
                    open={modalOpen}
                    mode={editingItem ? 'edit' : 'create'}
                    initialItem={editingItem}
                    defaultEntityType={activeSegment}
                    onClose={() => {
                        setModalOpen(false);
                        setEditingItem(null);
                    }}
                    onSubmit={handleSubmit}
                />

                <ConfirmDialog
                    open={!!deletingItem}
                    title="Eliminar entidad"
                    message={`¿Estás seguro de eliminar ${deletingItem?.name || 'esta entidad'}? Esta acción no se puede deshacer.`}
                    confirmLabel="Eliminar"
                    cancelLabel="Cancelar"
                    destructive
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setDeletingItem(null)}
                />
            </div>
        </PageTransition>
    );
}
