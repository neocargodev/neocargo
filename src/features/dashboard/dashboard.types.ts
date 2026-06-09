export interface DashboardKpiItem {
  title: string;
  value: string;
  trend?: number;
  isPositive?: boolean;
  trendText?: string;
}

export interface DashboardBrandItem {
  name: string;
  amount: string;
  colorToken: string;
}

/**
 * Visual status values used by ActivityCard to render badges.
 *
 * - `aprobado` / `accepted` — approved quote (emerald badge)
 * - `rechazado`             — rejected quote (rose badge)
 * - `sent`                  — quote sent, awaiting response (amber badge)
 * - `negotiation` / `negotiated` — under negotiation (violet badge)
 * - `discovery` / `opened`  — client reviewing quote (blue badge)
 * - `rejected`              — raw DB status, mapped to `rechazado` by processors
 * - `viewed`                — used by StatusIcon/NotificationDropdown externally
 */
export type DashboardActivityStatus =
    | 'aprobado'
    | 'rechazado'
    | 'sent'
    | 'negotiation'
    | 'discovery'
    | 'opened'
    | 'accepted'
    | 'rejected'
    | 'viewed'
    | 'negotiated';

export interface DashboardActivityItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  amount?: number;
  status: DashboardActivityStatus;
  type: 'call' | 'message' | 'file' | 'system';
  quoteId?: string;
  manager: {
    name: string;
    avatar: string;
  };
}

export interface DashboardMonthPoint {
  month: string;
  value: number;
}

export interface DashboardData {
  kpis: DashboardKpiItem[];
  topBrands: DashboardBrandItem[];
  topAgencies: DashboardBrandItem[];
  topContacts: DashboardBrandItem[];
  activities: DashboardActivityItem[];
  seasonality: {
    points: DashboardMonthPoint[];
    path: string;
    maxY: number;
  };
  isLoading: boolean;
  error: string | null;
}

// ── Processor Input Types ──

export interface QuoteJoinRow {
  quote_number: string;
  project_name: string;
  total_base: number;
  brands: { name: string } | { name: string }[] | null;
}

export type ActivityAction = 'sent' | 'accepted' | 'rejected' | 'opened';

export interface ActivityRow {
  id?: string;
  action: ActivityAction | (string & {});
  created_at: string;
  quote_id: string | null;
  quotes: QuoteJoinRow | QuoteJoinRow[] | null;
}

export interface KpiInput {
  quotes: Array<{ status: string; total_base: number }>;
  prevQuotes: Array<{ status: string; total_base: number }>;
  selectedYear: number;
}

export interface SeasonalityInput {
  quotes: Array<{ status: string; total_base: number; responded_at?: string | null; created_at: string }>;
}

export interface ActivityProcessorInput {
  rawActivities: ActivityRow[];
  userName: string;
  userAvatar: string;
}
