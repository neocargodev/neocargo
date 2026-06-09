'use client';

import { useCallback, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useEntityDetailLogic } from './EntityDetailScreen.logic';
import type { EntityDetailScreenProps } from './EntityDetailScreen.types';
import { PageTransition } from '@/components/ui/page-transition';
import { Skeleton } from '@/components/ui/skeleton/Skeleton';
import { EmptyState } from '@/components/ui/empty-state/EmptyState';
import { formatCurrency } from '@/lib/utils/formatCurrency';
import { Building2, TrendingUp, FileText, DollarSign, BarChart3, ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { EntityHero } from '../_entity-hero/EntityHero';
import { QuotesList } from '@/features/quotes/components/quotes-list/QuotesList';
import { DirectoryFormModal } from '@/features/directory/components/DirectoryFormModal/DirectoryFormModal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { useDirectoryMutations } from '@/features/directory/useDirectoryMutations';
import './EntityDetailScreen.styles.css';

export function EntityDetailScreen({ type, entityId }: EntityDetailScreenProps) {
    const router = useRouter();
    const [isYearMenuOpen, setIsYearMenuOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const {
        entity,
        setEntity,
        metrics,
        isLoading,
        error,
        typeLabel,
        selectedYear,
        setSelectedYear,
        availableYears,
        handleNewQuote,
        refresh,
    } = useEntityDetailLogic({ type, entityId });

    // Mutation logic
    const mutationType = type === 'brand' ? 'marca' : type === 'agency' ? 'agencia' : 'contacto';
    const { updateEntity, deleteEntity } = useDirectoryMutations(() => {
        refresh();
        setIsEditModalOpen(false);
    });

    const handleEditConfirm = async (payload: Record<string, unknown>) => {
        await updateEntity(mutationType, entityId, payload);
    };

    const handleDeleteConfirm = async () => {
        await deleteEntity(mutationType, entityId);
        setIsDeleteDialogOpen(false);
        router.push('/directory'); // Redireccionar al directorio tras eliminar
    };

    const handleAvatarChange = useCallback((newUrl: string) => {
        setEntity((prev) => prev ? { ...prev, logo_url: newUrl } : prev);
    }, [setEntity]);

    const entityFilter = useMemo(() => ({ type, id: entityId }), [type, entityId]);

    if (isLoading) {
        return (
            <PageTransition>
                <div className="entity-detail-screen">
                    <main className="entity-detail-main">
                        <section className="entity-detail-content-wrap">
                            <div className="entity-detail">
                                <Skeleton variant="rectangular" height="200px" />
                                <div className="entity-detail__metrics-skeleton">
                                    <Skeleton variant="rectangular" height="100px" />
                                    <Skeleton variant="rectangular" height="100px" />
                                    <Skeleton variant="rectangular" height="100px" />
                                    <Skeleton variant="rectangular" height="100px" />
                                </div>
                                <Skeleton variant="rectangular" height="300px" />
                            </div>
                        </section>
                    </main>
                </div>
            </PageTransition>
        );
    }

    if (error || !entity) {
        return (
            <PageTransition>
                <div className="entity-detail-screen">
                    <main className="entity-detail-main">
                        <section className="entity-detail-content-wrap">
                            <EmptyState
                                icon={Building2}
                                title="Entidad no encontrada"
                                description={error || 'No se pudo cargar la información'}
                                actionLabel="Volver al directorio"
                                onAction={() => router.push('/directory')}
                            />
                        </section>
                    </main>
                </div>
            </PageTransition>
        );
    }

    return (
        <PageTransition>
            <div className="entity-detail-screen">
                <main className="entity-detail-main">
                    <section className="entity-detail-content-wrap">
                        <div className="entity-detail">
                            <div className="entity-detail__topbar">
                                <div className="entity-detail__topbar-actions">
                                    <IconButton
                                        icon={Pencil}
                                        onClick={() => setIsEditModalOpen(true)}
                                        title="Editar"
                                        className="entity-detail__action-btn is-edit"
                                    />
                                    <IconButton
                                        icon={Trash2}
                                        onClick={() => setIsDeleteDialogOpen(true)}
                                        title="Eliminar"
                                        className="entity-detail__action-btn is-delete"
                                    />
                                </div>
                            </div>

                            {/* Mother Card - Split View AAA+ */}
                            <div className="entity-detail__overview-card">
                                {/* Left Column: Identity */}
                                <div className="entity-detail__overview-identity">
                                    <EntityHero
                                        entity={entity}
                                        type={type}
                                        typeLabel={typeLabel}
                                        onAvatarChange={handleAvatarChange}
                                    />
                                </div>

                                {/* Right Column: Performance & Context */}
                                {metrics && (
                                    <div className="entity-detail__performance-section">
                                        <div className="entity-performance__header">
                                            <h2 className="entity-performance__title">Rendimiento</h2>
                                            <div className="entity-performance__year-filter">
                                                <div className="entity-custom-select">
                                                    <button
                                                        type="button"
                                                        className="entity-custom-select__trigger"
                                                        onClick={() => setIsYearMenuOpen(!isYearMenuOpen)}
                                                    >
                                                        <span>{selectedYear === 'all' ? 'Todo el tiempo' : selectedYear}</span>
                                                        <ChevronDown size={14} className={`entity-custom-select__chevron ${isYearMenuOpen ? 'is-open' : ''}`} />
                                                    </button>

                                                    <AnimatePresence>
                                                        {isYearMenuOpen && (
                                                            <motion.div
                                                                className="entity-custom-select__menu"
                                                                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                                            >
                                                                <button
                                                                    className="entity-custom-select__option"
                                                                    data-selected={selectedYear === 'all'}
                                                                    onClick={() => { setSelectedYear('all'); setIsYearMenuOpen(false); }}
                                                                >
                                                                    Todo el tiempo
                                                                </button>
                                                                {availableYears.map(year => (
                                                                    <button
                                                                        key={year}
                                                                        className="entity-custom-select__option"
                                                                        data-selected={selectedYear === year}
                                                                        onClick={() => { setSelectedYear(year); setIsYearMenuOpen(false); }}
                                                                    >
                                                                        {year}
                                                                    </button>
                                                                ))}
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="entity-detail__metrics-grid">
                                            <div className="entity-metric-card">
                                                <div className="entity-metric-card__header">
                                                    <div className="entity-metric-card__info">
                                                        <span className="entity-metric-card__label">Ingresos</span>
                                                        <span className="entity-metric-card__value">
                                                            {formatCurrency(metrics.totalRevenue, 'GTQ')}
                                                        </span>
                                                    </div>
                                                    <div className="entity-metric-card__icon-wrap entity-metric-card__icon-wrap--emerald">
                                                        <DollarSign size={18} />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="entity-metric-card">
                                                <div className="entity-metric-card__header">
                                                    <div className="entity-metric-card__info">
                                                        <span className="entity-metric-card__label">Cotizaciones</span>
                                                        <span className="entity-metric-card__value">{metrics.totalProjects}</span>
                                                    </div>
                                                    <div className="entity-metric-card__icon-wrap entity-metric-card__icon-wrap--blue">
                                                        <FileText size={18} />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="entity-metric-card">
                                                <div className="entity-metric-card__header">
                                                    <div className="entity-metric-card__info">
                                                        <span className="entity-metric-card__label">Aprobación</span>
                                                        <span className="entity-metric-card__value">{metrics.acceptanceRate}%</span>
                                                    </div>
                                                    <div className="entity-metric-card__icon-wrap entity-metric-card__icon-wrap--violet">
                                                        <BarChart3 size={18} />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="entity-metric-card">
                                                <div className="entity-metric-card__header">
                                                    <div className="entity-metric-card__info">
                                                        <span className="entity-metric-card__label">Pendientes</span>
                                                        <span className="entity-metric-card__value">{metrics.pendingQuotes}</span>
                                                    </div>
                                                    <div className="entity-metric-card__icon-wrap entity-metric-card__icon-wrap--amber">
                                                        <TrendingUp size={18} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>



                            {/* Quote History */}
                            <div className="entity-detail__section">
                                <QuotesList
                                    entityFilter={entityFilter}
                                    onNewQuote={handleNewQuote}
                                />
                            </div>
                        </div>
                    </section>
                </main>

                <DirectoryFormModal
                    open={isEditModalOpen}
                    mode="edit"
                    initialItem={{
                        id: entityId,
                        type: mutationType,
                        name: entity.name,
                        email: entity.email,
                        phone: entity.phone,
                        address: entity.address,
                        notes: entity.notes,
                        created_at: entity.created_at,
                    }}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleEditConfirm}
                />

                <ConfirmDialog
                    open={isDeleteDialogOpen}
                    title="Eliminar entidad"
                    message={`¿Estás seguro de que deseas eliminar a ${entity.name}? Esta acción no se puede deshacer.`}
                    confirmLabel="Eliminar definitivamente"
                    destructive
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setIsDeleteDialogOpen(false)}
                />
            </div>
        </PageTransition>
    );
}
