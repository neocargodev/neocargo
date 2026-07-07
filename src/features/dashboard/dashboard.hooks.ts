'use client';

import { useMemo } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import type {
  DashboardData,
  DashboardBrandItem,
} from './dashboard.types';
import { aggregateTopEntities, filterByYear } from './dashboard.utils';
import { unwrapJoin, getErrorMessage, createScopedKey, useCachedResource } from '@/lib/utils';
import { logger } from '@/lib/logger';
import { buildKpis, buildActivities, buildSeasonality } from './dashboard.processors';
import type { ActivityRow } from './dashboard.types';
import type { DashboardQuoteRow } from '@/features/quotes/quotes.types';

/**
 * Hook para obtener los años que tienen cotizaciones aceptadas.
 * Solo muestra años con datos reales.
 */
export function useAvailableYears() {
  const supabase = useSupabase();

  const { data, isLoading } = useCachedResource<number[]>(
    createScopedKey('dashboard-years'),
    async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data } = await supabase
        .from('quotes')
        .select('created_at, responded_at')
        .eq('user_id', user.id)
        .is('deleted_at', null);

      const yearSet = new Set<number>();
      (data || []).forEach(q => {
        const date = q.responded_at || q.created_at;
        if (date) yearSet.add(new Date(date).getFullYear());
      });

      return Array.from(yearSet).sort((a, b) => b - a);
    }
  );

  return { years: data ?? [], isLoading };
}

/**
 * Hook para obtener todos los datos del dashboard desde Supabase.
 * Filtra por año seleccionado.
 */
export function useDashboardData(selectedYear: number): DashboardData {
  const supabase = useSupabase();

  const cacheKey = useMemo(
    () => createScopedKey('dashboard-data', selectedYear),
    [selectedYear]
  );

  const { data, isLoading, error } = useCachedResource<Omit<DashboardData, 'isLoading' | 'error'>>(
    cacheKey,
    async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          return {
            kpis: [],
            topBrands: [],
            topAgencies: [],
            topContacts: [],
            activities: [],
            seasonality: { points: [], path: '', maxY: 0 },
          };
        }

        const twoYearStart = `${selectedYear - 1}-01-01T00:00:00`;
        const yearEnd = `${selectedYear}-12-31T23:59:59`;
        const currentYearStart = `${selectedYear}-01-01T00:00:00`;

        const [
          quotesRes,
          activitiesRes,
          brandsRes,
          agenciesRes,
          contactsRes
        ] = await Promise.all([
          supabase
            .from('quotes')
            .select('status, total_base, created_at, responded_at')
            .eq('user_id', user.id)
            .is('deleted_at', null)
            .gte('created_at', twoYearStart)
            .lte('created_at', yearEnd),

          supabase
            .from('activity_log')
            .select(`
                            action,
                            created_at,
                            quote_id,
                            quotes (
                                quote_number,
                                project_name,
                                total_base,
                                brands (name)
                            )
                        `)
            .order('created_at', { ascending: false })
            .limit(5),

          supabase
            .from('quotes')
            .select('total_base, responded_at, created_at, brands(id, name)')
            .eq('user_id', user.id)
            .is('deleted_at', null)
            .eq('status', 'accepted')
            .gte('created_at', currentYearStart)
            .lte('created_at', yearEnd),

          supabase
            .from('quotes')
            .select('total_base, responded_at, created_at, agencies(id, name)')
            .eq('user_id', user.id)
            .is('deleted_at', null)
            .eq('status', 'accepted')
            .gte('created_at', currentYearStart)
            .lte('created_at', yearEnd),

          supabase
            .from('quotes')
            .select('total_base, responded_at, created_at, contacts(id, name)')
            .eq('user_id', user.id)
            .is('deleted_at', null)
            .eq('status', 'accepted')
            .gte('created_at', currentYearStart)
            .lte('created_at', yearEnd),
        ]);

        if (quotesRes.error) throw quotesRes.error;
        if (activitiesRes.error) throw activitiesRes.error;
        if (brandsRes.error) throw brandsRes.error;
        if (agenciesRes.error) throw agenciesRes.error;
        if (contactsRes.error) throw contactsRes.error;

        if (!quotesRes.data || !activitiesRes.data) {
          throw new Error('No se pudieron cargar los datos. Intenta recargar la página.');
        }

        const allQuotes = quotesRes.data;
        const rawActivities = activitiesRes.data;
        const allBrands = brandsRes.data || [];
        const allAgencies = agenciesRes.data || [];
        const allContacts = contactsRes.data || [];

        const quotes = filterByYear(allQuotes, selectedYear);

        const rawBrands = allBrands as DashboardQuoteRow[];
        const rawAgencies = allAgencies as DashboardQuoteRow[];
        const rawContacts = allContacts as DashboardQuoteRow[];

        const prevYear = selectedYear - 1;
        const prevQuotes = filterByYear(allQuotes, prevYear);

        const kpis = buildKpis({ quotes, prevQuotes, selectedYear });

        const topBrands: DashboardBrandItem[] = aggregateTopEntities(
          rawBrands,
          (item) => unwrapJoin(item.brands)?.name || 'Varios',
          10
        );

        const topAgencies: DashboardBrandItem[] = aggregateTopEntities(
          rawAgencies,
          (item) => unwrapJoin(item.agencies)?.name || null,
          10
        );

        const topContacts: DashboardBrandItem[] = aggregateTopEntities(
          rawContacts,
          (item) => unwrapJoin(item.contacts)?.name || null,
          10
        );

        const userName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario';
        const userAvatar = user.user_metadata?.avatar_url || null;
        const activities = buildActivities({
            rawActivities: rawActivities as ActivityRow[],
            userName,
            userAvatar: userAvatar || undefined,
        });

        const seasonality = buildSeasonality({ quotes });

        return {
          kpis,
          topBrands,
          topAgencies,
          topContacts,
          activities,
          seasonality,
        };

      } catch (err: unknown) {
        logger.error('Dashboard data fetch failed', { error: err });
        throw new Error(getErrorMessage(err));
      }
    }
  );

  return {
    kpis: data?.kpis ?? [],
    topBrands: data?.topBrands ?? [],
    topAgencies: data?.topAgencies ?? [],
    topContacts: data?.topContacts ?? [],
    activities: data?.activities ?? [],
    seasonality: data?.seasonality ?? { points: [], path: '', maxY: 0 },
    isLoading,
    error,
  };
}
