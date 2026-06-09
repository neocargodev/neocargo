'use client';

import React, { useRef } from 'react';
import { useRouter } from 'next/navigation';

import { FileText, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageTransitionRef } from '@/components/ui/page-transition';
import { Card } from '@/components/ui/card/Card';
import { SegmentedControl } from '@/components/ui/select/SegmentedControl/SegmentedControl';
import { SearchBar } from '@/components/ui/input/SearchBar/SearchBar';
import { Select } from '@/components/ui/select/Select';
import { SortStepper } from '@/components/ui/sort-stepper/SortStepper';
import { Skeleton } from '@/components/ui/skeleton/Skeleton';
import { EmptyState } from '@/components/ui/empty-state/EmptyState';
import { cn } from '@/lib/utils/cn';
import { QuoteRow } from '@/features/quotes/components/quote-row/QuoteRow';
import { useQuotesList } from './QuotesList.logic';
import { SortKey, QuoteStatusFilter, QuotesListProps } from './QuotesList.types';
import './QuotesList.styles.css';

export function QuotesList({ entityFilter, onNewQuote }: QuotesListProps = {}) {
    const router = useRouter();
    const transitionRef = useRef<PageTransitionRef>(null);
    const {
        quotes,
        summary,
        isLoading,
        error,
        statusFilter,
        setStatusFilter,
        searchQuery,
        setSearchQuery,
        currencyFilter,
        setCurrencyFilter,
        monthFilter,
        handleMonthChange,
        yearFilter,
        setYearFilter,
        availableYears,
        sortConfig,
        handleSort,
        refresh,
        page,
        setPage,
        totalCount,
        hasNextPage,
        hasPrevPage,
        pageSize,
    } = useQuotesList(entityFilter);

    const MONTH_NAMES = [
        'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
        'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
    ];

    const monthOptions = [
        { value: 'all', label: 'todas', isSpecial: true },
        ...MONTH_NAMES.map((name, i) => ({ value: String(i), label: name })),
    ];

    const yearOptions = availableYears.map(y => ({ value: String(y), label: String(y) }));

    const handleNewQuoteClick = async () => {
        if (onNewQuote) {
            onNewQuote();
        } else {
            await transitionRef.current?.playExit();
            router.push('/dashboard/quotes/new');
        }
    };

    const statusOptions = [
        { label: 'Todas', value: 'all', count: summary.all },
        { label: 'Borrador', value: 'draft', count: summary.draft },
        { label: 'Enviadas', value: 'sent', count: summary.sent },
        { label: 'Aceptadas', value: 'accepted', count: summary.accepted },
        { label: 'Rechazadas', value: 'rejected', count: summary.rejected },
    ];

    const renderHeader = (label: string, key: SortKey, align: 'left' | 'right' = 'left') => (
        <div
            className={cn("sort-header", align === 'right' && "justify-end")}
            onClick={() => handleSort(key)}
        >
            <span>{label}</span>
            <SortStepper
                direction={sortConfig.key === key ? sortConfig.direction : null}
                onSort={(dir) => handleSort(key, dir)}
            />
        </div>
    );

    return (
        <div className="quotes-list-wrapper">
            <div className="quotes-topbar px-2">
                <div className="quotes-topbar-left">
                    <div className="quotes-date-group">
                        <Select
                            value={String(monthFilter)}
                            onChange={handleMonthChange}
                            options={monthOptions}
                            variant="pill"
                            width={140}
                        />

                        <Select
                            value={String(yearFilter)}
                            onChange={(val) => setYearFilter(Number(val))}
                            options={yearOptions}
                            variant="pill"
                            width={100}
                        />
                    </div>

                    <SearchBar
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar..."
                        className="quotes-search-field"
                        variant="secondary"
                        width={240}
                    />
                </div>

                {/* Mobile Filter */}
                <div className="quotes-topbar-mobile">
                    <div className="flex flex-col gap-3 w-full">
                        <SearchBar
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar cotizaciones..."
                            className="w-full"
                            variant="secondary"
                        />
                        {/* Row 1: Month, Year */}
                        <div className="flex gap-2 w-full">
                            <Select
                                value={String(monthFilter)}
                                onChange={handleMonthChange}
                                options={monthOptions}
                                variant="pill"
                                className="flex-1 min-w-0"
                            />
                            <Select
                                value={String(yearFilter)}
                                onChange={(val) => setYearFilter(Number(val))}
                                options={yearOptions}
                                variant="pill"
                                className="flex-1 min-w-0"
                            />
                        </div>
                        {/* Row 2: Currency, Status */}
                        <div className="flex gap-2 w-full">
                            <Select
                                value={currencyFilter}
                                onChange={(val) => setCurrencyFilter(val as 'all' | 'GTQ' | 'USD')}
                                options={[
                                    { value: 'all', label: 'Monedas' },
                                    { value: 'GTQ', label: 'GTQ' },
                                    { value: 'USD', label: 'USD' },
                                ]}
                                variant="pill"
                                className="flex-1 min-w-0"
                            />
                            <Select
                                value={statusFilter}
                                onChange={(val) => setStatusFilter(val as QuoteStatusFilter)}
                                options={statusOptions}
                                variant="pill"
                                placeholder="Estado de cotización"
                                className="flex-1 min-w-0"
                            />
                        </div>
                    </div>
                </div>

                <div className="quotes-topbar-right">
                    <Select
                        value={currencyFilter}
                        onChange={(val) => setCurrencyFilter(val as 'all' | 'GTQ' | 'USD')}
                        options={[
                            { value: 'all', label: 'Monedas' },
                            { value: 'GTQ', label: 'GTQ' },
                            { value: 'USD', label: 'USD' },
                        ]}
                        variant="pill"
                    />
                    <SegmentedControl
                        options={statusOptions}
                        value={statusFilter}
                        onChange={(val) => setStatusFilter(val as QuoteStatusFilter)}
                    />
                </div>
            </div>

            {/* ── Main List ── */}
            <Card className="quotes-list-container">


                {isLoading ? (
                    <div className="p-6 flex flex-col gap-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Skeleton key={i} variant="rectangular" height={56} borderRadius={10} />
                        ))}
                    </div>
                ) : error ? (
                    <EmptyState
                        icon={AlertCircle}
                        title="Error al cargar cotizaciones"
                        description={error}
                    />
                ) : quotes.length === 0 ? (
                    <EmptyState
                        icon={FileText}
                        title="No hay cotizaciones"
                        description={
                            searchQuery || statusFilter !== 'all' || currencyFilter !== 'all'
                                ? 'No se encontraron resultados para los filtros aplicados.'
                                : 'Comienza creando tu primera cotización para verla aquí.'
                        }
                        actionLabel={
                            !searchQuery && statusFilter === 'all' && currencyFilter === 'all'
                                ? 'Crear cotización'
                                : undefined
                        }
                        onAction={
                            !searchQuery && statusFilter === 'all' && currencyFilter === 'all'
                                ? handleNewQuoteClick
                                : undefined
                        }
                    />
                ) : (
                    <div className="quotes-table">
                        <div className="quotes-table-header">
                            {renderHeader('Fecha', 'created_at')}
                            {renderHeader('Proyecto', 'project_name')}

                            {/* Dynamic Columns based on entity context */}
                            {entityFilter?.type === 'brand' ? (
                                <>
                                    {renderHeader('Agencia', 'agency_name')}
                                    {renderHeader('Contacto', 'contact_name')}
                                </>
                            ) : entityFilter?.type === 'agency' ? (
                                <>
                                    {renderHeader('Marca', 'brand_name')}
                                    {renderHeader('Contacto', 'contact_name')}
                                </>
                            ) : (
                                // Default (Contact or No Filter)
                                <>
                                    {renderHeader('Cliente', 'brand_name')}
                                    {renderHeader('Agencia', 'agency_name')}
                                </>
                            )}

                            {renderHeader('Total', 'total', 'right')}
                            {renderHeader('Estado', 'status', 'right')}
                        </div>
                        <div className="divide-y divide-separator-opaque">
                            {quotes.map((quote) => (
                                <QuoteRow key={quote.id} quote={quote} entityFilter={entityFilter} onMutate={refresh} />
                            ))}
                        </div>
                    </div>
                )}

                {/* ── Pagination ── */}
                {!isLoading && !error && totalCount > pageSize && (
                    <div className="quotes-pagination">
                        <button
                            className="quotes-pagination-btn"
                            disabled={!hasPrevPage}
                            onClick={() => setPage(page - 1)}
                            aria-label="Página anterior"
                        >
                            <ChevronLeft size={16} />
                            <span>Anterior</span>
                        </button>
                        <span className="quotes-pagination-info">
                            Página {page + 1} de {Math.ceil(totalCount / pageSize)}
                        </span>
                        <button
                            className="quotes-pagination-btn"
                            disabled={!hasNextPage}
                            onClick={() => setPage(page + 1)}
                            aria-label="Página siguiente"
                        >
                            <span>Siguiente</span>
                            <ChevronRight size={16} />
                        </button>
                    </div>
                )}
            </Card>

        </div>
    );
}

