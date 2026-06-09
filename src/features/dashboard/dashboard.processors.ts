/**
 * Pure data processors for dashboard analytics.
 * Extracted from useDashboardData for testability and SRP.
 */

import type {
    DashboardKpiItem,
    DashboardActivityItem,
    DashboardMonthPoint,
    DashboardActivityStatus,
    KpiInput,
    SeasonalityInput,
    ActivityProcessorInput,
} from './dashboard.types';
import { unwrapJoin, formatRelativeTime } from '@/lib/utils';
import { CHART_MIN_Y_AXIS } from '@/lib/constants';

// ── KPI Processing ──

/** Calculate percentage change. Returns empty object if no meaningful data. */
export function calcTrend(current: number, prev: number): { trend?: number; isPositive?: boolean } {
    if (prev === 0 && current === 0) return {};
    if (prev === 0) return { trend: 100, isPositive: current > 0 };
    const pct = Math.round(((current - prev) / prev) * 100);
    return { trend: Math.abs(pct), isPositive: pct >= 0 };
}

export function buildKpis({ quotes, prevQuotes, selectedYear }: KpiInput): DashboardKpiItem[] {
    // Single-pass aggregation over current-year quotes: O(n) instead of O(4n)
    let totalIncome = 0;
    let pendingQuotes = 0;
    let acceptedCount = 0;
    let rejectedCount = 0;

    for (const q of quotes) {
        const amount = Number(q.total_base) || 0;
        if (q.status === 'accepted') { totalIncome += amount; acceptedCount++; }
        else if (q.status === 'rejected') { rejectedCount++; }
        else if (q.status === 'sent') { pendingQuotes++; }
    }

    const totalQuotes = quotes.length;
    const closingRate = (acceptedCount + rejectedCount) > 0
        ? Math.round((acceptedCount / (acceptedCount + rejectedCount)) * 100)
        : 0;

    // Single-pass for previous year
    let prevIncome = 0;
    for (const q of prevQuotes) {
        if (q.status === 'accepted') prevIncome += Number(q.total_base) || 0;
    }
    const prevTotal = prevQuotes.length;

    const prevYear = selectedYear - 1;
    const trendLabel = `vs ${prevYear}`;

    const efectividadPer10 = Math.round(closingRate / 10);
    const efectividadSubtitle = closingRate > 0
        ? `Aprueban ${efectividadPer10} de cada 10 cotizaciones`
        : 'Sin datos suficientes';

    return [
        { title: 'Ingresos', value: `Q${totalIncome.toLocaleString('es-GT')}`, ...calcTrend(totalIncome, prevIncome), trendText: trendLabel },
        { title: 'Cotizaciones', value: totalQuotes.toString(), ...calcTrend(totalQuotes, prevTotal), trendText: trendLabel },
        { title: 'En Espera', value: pendingQuotes.toString() },
        { title: `Cotizaciones aprobadas\n${efectividadSubtitle}`, value: `${closingRate}%` },
    ];
}

// ── Activity Processing ──

/** Human-readable labels per action (module-level to avoid re-allocation). */
const ACTION_TEXT: Readonly<Record<string, string>> = {
    sent: 'Cotización enviada',
    accepted: 'Presupuesto aprobado',
    rejected: 'Cotización no aceptada',
    opened: 'El cliente revisó la cotización',
} as const;

const ACTION_STATUS_MAP: Readonly<Record<string, DashboardActivityStatus>> = {
    accepted: 'aprobado',
    rejected: 'rechazado',
    sent: 'sent',
    opened: 'discovery',
} as const;

const ACTION_TYPE_MAP: Readonly<Record<string, 'call' | 'message' | 'file' | 'system'>> = {
    sent: 'message',
    opened: 'call',
    accepted: 'system',
    rejected: 'file',
} as const;

export function buildActivities({ rawActivities, userName, userAvatar }: ActivityProcessorInput): DashboardActivityItem[] {
    return rawActivities.map((act, idx) => {
        const dateObj = new Date(act.created_at);
        const quote = unwrapJoin(act.quotes);
        const quoteBrand = quote?.brands;
        const brandName = unwrapJoin(quoteBrand)?.name || 'Cliente';
        const projectName = quote?.project_name || '';

        const base = ACTION_TEXT[act.action] || 'Actividad registrada';
        const description = projectName ? `${base} · ${projectName}` : base;

        return {
            id: act.id || `act-${idx}`,
            title: brandName,
            description,
            amount: quote?.total_base ? Number(quote.total_base) : undefined,
            date: formatRelativeTime(act.created_at),
            time: dateObj.toLocaleTimeString('es-GT', { hour: 'numeric', minute: '2-digit', hour12: true }),
            status: ACTION_STATUS_MAP[act.action] || 'discovery',
            type: ACTION_TYPE_MAP[act.action] || 'system',
            quoteId: act.quote_id || undefined,
            manager: { name: userName, avatar: userAvatar },
        };
    });
}

// ── Seasonality Processing ──

/** Month labels used for dashboard seasonality chart (es-GT short names). */
const MONTH_LABELS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'] as const;

export function buildSeasonality({ quotes }: SeasonalityInput): {
    points: DashboardMonthPoint[];
    path: string;
    maxY: number;
} {
    const monthlyTotals = new Float64Array(12);

    for (const q of quotes) {
        if (q.status !== 'accepted') continue;
        const dateStr = q.responded_at || q.created_at;
        const mIndex = new Date(dateStr).getMonth();
        monthlyTotals[mIndex] += Number(q.total_base) || 0;
    }

    const points: DashboardMonthPoint[] = MONTH_LABELS.map((m, i) => ({
        month: m,
        value: monthlyTotals[i],
    }));

    const maxY = Math.max(...points.map(p => p.value), CHART_MIN_Y_AXIS);
    const path = generateSVGPath(points, maxY);

    return { points, path, maxY };
}

// ── SVG Chart Constants ──

/** Chart viewport dimensions matching the SeasonalityChart SVG viewBox. */
const CHART_WIDTH = 983;
const CHART_HEIGHT = 216;
const CHART_BASELINE = 228;
const CHART_TOP_PADDING = 12;

/**
 * Generates a smooth SVG path (Bézier curves) for the seasonality chart.
 * Uses Catmull-Rom → Bézier conversion for natural curvature.
 */
export function generateSVGPath(points: DashboardMonthPoint[], maxY: number): string {
    if (points.length === 0 || maxY <= 0) return '';

    const stepX = CHART_WIDTH / (points.length - 1);

    const coords = points.map((p, i) => {
        const x = i * stepX;
        const y = CHART_BASELINE - (p.value / maxY) * CHART_HEIGHT + (p.value > 0 ? 0 : CHART_TOP_PADDING);
        return { x, y: Math.max(y, CHART_TOP_PADDING) };
    });

    let path = `M ${coords[0].x} ${coords[0].y}`;

    for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[i === 0 ? i : i - 1];
        const p1 = coords[i];
        const p2 = coords[i + 1];
        const p3 = coords[i + 2 === coords.length ? i + 1 : i + 2];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    return path;
}
