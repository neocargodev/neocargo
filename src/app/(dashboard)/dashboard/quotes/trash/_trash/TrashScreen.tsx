'use client';

import React from 'react';
import { RotateCcw, Trash2, Trash, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTrashScreenLogic } from './TrashScreen.logic';
import { EmptyState } from '@/components/ui/empty-state/EmptyState';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { Card } from '@/components/ui/card/Card';
import { Skeleton } from '@/components/ui/skeleton/Skeleton';
import { SearchBar } from '@/components/ui/input/SearchBar/SearchBar';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { PageTransition } from '@/components/ui/page-transition';
import './TrashScreen.styles.css';

export function TrashScreen() {
    const router = useRouter();
    const {
        quotes,
        rawQuotes,
        searchQuery,
        setSearchQuery,
        isLoading,
        error,
        showEmptyConfirm,
        setShowEmptyConfirm,
        showDeleteConfirm,
        setShowDeleteConfirm,
        handleRestore,
        handleDeleteClick,
        handleDeleteConfirm,
        handleEmptyClick,
        handleEmptyConfirm,
    } = useTrashScreenLogic();

    const formattedDeletedDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-GT', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <PageTransition>
            <div className="trash-screen">
                {/* ── Topbar ── */}
                <div className="trash-topbar">
                    <div className="trash-topbar-left">
                        <SearchBar
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar..."
                            className="quotes-search-field"
                            variant="secondary"
                            width={240}
                        />
                    </div>
                    {rawQuotes.length > 0 && (
                        <button
                            className="trash-btn-empty"
                            onClick={handleEmptyClick}
                            disabled={isLoading}
                        >
                            <Trash size={16} />
                            <span>Vaciar papelera</span>
                        </button>
                    )}
                </div>

                {/* ── Content Area (Card Table) ── */}
                <Card className="quotes-list-container">
                    {isLoading ? (
                        <div className="p-6 flex flex-col gap-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <Skeleton key={i} variant="rectangular" height={56} borderRadius={10} />
                            ))}
                        </div>
                    ) : error ? (
                        <EmptyState
                            icon={AlertTriangle}
                            title="Error al cargar la papelera"
                            description={error}
                        />
                    ) : rawQuotes.length === 0 ? (
                        <EmptyState
                            icon={Trash2}
                            title="La papelera está vacía"
                            description="Las cotizaciones que elimines aparecerán aquí para que puedas recuperarlas o eliminarlas definitivamente."
                        />
                    ) : quotes.length === 0 ? (
                        <EmptyState
                            icon={Trash2}
                            title="Sin resultados"
                            description="No se encontraron cotizaciones eliminadas que coincidan con tu búsqueda."
                        />
                    ) : (
                        <div className="quotes-table">
                            <div className="quotes-table-header trash-table-header">
                                <span>Fecha elim.</span>
                                <span>Proyecto</span>
                                <span>Cliente</span>
                                <span>Agencia</span>
                                <span className="text-right">Monto</span>
                                <span className="text-right">Acciones</span>
                            </div>
                            <div className="divide-y divide-separator/30">
                                {quotes.map((quote) => (
                                    <div key={quote.id} className="quote-row trash-row">
                                        <span className="quote-item-date">
                                            {formattedDeletedDate(quote.deleted_at)}
                                        </span>
                                        <div className="quote-item-project">
                                            <span className="quote-item-project-name">{quote.project_name}</span>
                                            <span className="quote-item-number">{quote.quote_number}</span>
                                        </div>
                                        <span className="quote-item-client">{quote.brand_name}</span>
                                        <span className="quote-item-agency">{quote.agency_name || 'Trabajo Directo'}</span>
                                        <span className="quote-item-amount font-semibold">
                                            {formatCurrency(quote.total_final || quote.total, quote.currency)}
                                        </span>
                                        <div className="quote-item-actions flex justify-end gap-2">
                                            <button
                                                className="trash-action-btn trash-action-btn--restore"
                                                onClick={() => handleRestore(quote)}
                                                title="Restaurar cotización"
                                            >
                                                <RotateCcw size={18} />
                                            </button>
                                            <button
                                                className="trash-action-btn trash-action-btn--delete"
                                                onClick={() => handleDeleteClick(quote)}
                                                title="Eliminar permanentemente"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </Card>

                {/* ── Dialogs ── */}
                 <ConfirmDialog
                    open={showEmptyConfirm}
                    title="Vaciar papelera"
                    message="¿Estás seguro de que deseas eliminar permanentemente todas las cotizaciones de la papelera? Esta acción no se puede deshacer y borrará los registros de forma definitiva."
                    confirmLabel="Vaciar papelera"
                    cancelLabel="Cancelar"
                    destructive={true}
                    onConfirm={handleEmptyConfirm}
                    onCancel={() => setShowEmptyConfirm(false)}
                />

                <ConfirmDialog
                    open={showDeleteConfirm !== null}
                    title="Eliminar permanentemente"
                    message={`¿Estás seguro de que deseas eliminar definitivamente la cotización ${showDeleteConfirm?.quote_number}? Esta acción es irreversible.`}
                    confirmLabel="Eliminar permanentemente"
                    cancelLabel="Cancelar"
                    destructive={true}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setShowDeleteConfirm(null)}
                />
            </div>
        </PageTransition>
    );
}
