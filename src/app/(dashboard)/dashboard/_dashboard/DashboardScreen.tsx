'use client';

// 1. React/Next
import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
// 2. Librerías externas
import { ChartPie, Clock3, DollarSign, TrendingUp } from 'lucide-react';
// 3. Componentes internos

import { StandardStatCard } from '@/features/dashboard/components/kpi/StandardStatCard';
import { MainStatCard } from '@/features/dashboard/components/kpi/MainStatCard';
import { ProgressStatCard } from '@/features/dashboard/components/kpi/ProgressStatCard';
import { ActivityCard } from '@/features/dashboard/components/activity/ActivityCard';
import { BrandsCard } from '@/features/dashboard/components/brands/BrandsCard';
import { Select } from '@/components/ui/select/Select';
import { SeasonalityChart } from '@/features/dashboard/components/seasonality/SeasonalityChart';
// 4. Hooks/Services
import { useDashboardData, useAvailableYears } from '@/features/dashboard/dashboard.hooks';
// 5. Relativos
import { useDashboardScreenLogic } from './DashboardScreen.logic';
// 6. Estilos
import './DashboardScreen.styles.css';

export function DashboardScreen() {
  // Año seleccionado (default: año actual)
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  // Hooks
  const { years: availableYears } = useAvailableYears();
  const { kpis, topBrands, topAgencies, topContacts, activities, seasonality, isLoading, error } = useDashboardData(selectedYear);
  const { brandsFilter, setBrandsFilter } = useDashboardScreenLogic();
  const router = useRouter();

  const handleClickActivity = useCallback((item: { quoteId?: string }) => {
    if (item.quoteId) {
      router.push(`/dashboard/quotes/${item.quoteId}`);
    }
  }, [router]);

  const kpiVisuals = [
    { icon: DollarSign, tone: 'emerald' as const },
    { icon: TrendingUp, tone: 'blue' as const },
    { icon: Clock3, tone: 'amber' as const },
    { icon: ChartPie, tone: 'violet' as const },
  ];

  // Opciones para el selector de año (incluye año actual si no hay datos)
  const yearOptions = availableYears.length > 0
    ? availableYears.map(y => ({ value: y.toString(), label: y.toString() }))
    : [{ value: currentYear.toString(), label: currentYear.toString() }];


  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-primary text-red-500">
        Error al cargar datos: {error}
      </div>
    );
  }

  return (
    <div className="dashboard-screen">
      <main className="dashboard-main dashboard-scroll-hidden">
        <section className="dashboard-content-wrap">
          {/* Main Layout Grid (Row 1: Ingresos | Row 2: Graph + KPIs | Row 3: Brands + Activity) */}
          <section className="dashboard-main-grid">
            {isLoading ? (
              /* Skeleton fallback */
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-[200px] rounded-2xl bg-bg-secondary animate-pulse border border-separator-opaque grid-span-2" />
              ))
            ) : (
              <>
                {/* ── GRUPO 1: KPIs y Gráfica ── */}
                <section className="dashboard-top-section">
                  {/* Year Filter — Global */}
                  <div className="dashboard-year-filter-wrapper">
                    <Select
                      value={selectedYear.toString()}
                      onChange={(v) => setSelectedYear(parseInt(v))}
                      options={yearOptions}
                      className="dashboard-year-filter"
                    />
                  </div>

                  {/* KPIs Row: 4 cards, each taking parallel space */}
                  <div className="dashboard-kpi-row">
                    {kpis.length > 0 && (
                      <MainStatCard
                        title={kpis[0].title}
                        value={kpis[0].value}
                        icon={kpiVisuals[0].icon}
                        tone={kpiVisuals[0].tone}
                        trend={kpis[0].trend}
                        isPositive={kpis[0].isPositive}
                        trendText={kpis[0].trendText}
                      />
                    )}

                    {kpis.length > 1 && (
                      <StandardStatCard
                        title={kpis[1].title}
                        value={kpis[1].value}
                        icon={kpiVisuals[1].icon}
                        tone={kpiVisuals[1].tone}
                        trend={kpis[1].trend}
                        isPositive={kpis[1].isPositive}
                        trendText={kpis[1].trendText}
                      />
                    )}

                    {kpis.length > 3 && (
                      <ProgressStatCard
                        title={kpis[3].title}
                        value={kpis[3].value}
                        icon={kpiVisuals[3].icon}
                        tone={kpiVisuals[3].tone}
                        trend={kpis[3].trend}
                        isPositive={kpis[3].isPositive}
                        trendText={kpis[3].trendText}
                        progressPercentage={parseInt(kpis[3].value) || 0}
                      />
                    )}

                    {kpis.length > 2 && (
                      <StandardStatCard
                        title={kpis[2].title}
                        value={kpis[2].value}
                        icon={kpiVisuals[2].icon}
                        tone={kpiVisuals[2].tone}
                        trend={kpis[2].trend}
                        isPositive={kpis[2].isPositive}
                        trendText={kpis[2].trendText}
                      />
                    )}
                  </div>

                  {/* ── FILA NUEVA ── */}
                  {/* 2. Graph (6 cols) */}
                  <div className="grid-span-6 dashboard-seasonality-wrapper">
                    <SeasonalityChart
                      data={{ points: seasonality.points, maxY: seasonality.maxY }}
                      isLoading={isLoading}
                    />
                  </div>
                </section>

                {/* ── GRUPO 2: Top Clientes y Actividad ── */}
                <section className="dashboard-bottom-section">
                  {/* 4. Top Brands (2 cols) */}
                  <div className="grid-span-2">
                    <BrandsCard
                      brands={topBrands}
                      agencies={topAgencies}
                      contacts={topContacts}
                      filter={brandsFilter}
                      onFilterChange={setBrandsFilter}
                      isLoading={isLoading}
                    />
                  </div>

                  {/* 5. Activity (4 cols) */}
                  <div className="grid-span-4">
                    <ActivityCard
                      activities={activities}
                      isLoading={isLoading}
                      onClickActivity={handleClickActivity}
                    />
                  </div>
                </section>
              </>
            )}
          </section>
        </section>
      </main>
    </div>
  );
}
