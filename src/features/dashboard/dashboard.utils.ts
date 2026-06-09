interface AggregatedEntity {
    name: string;
    amount: string;
    colorToken: string;
}

const COLOR_TOKENS = [
    'var(--state-emerald-fg)',
    'var(--state-blue-fg)',
    'var(--state-amber-fg)',
    'var(--state-violet-fg)',
];

/**
 * Aggregate entities by name, format amounts, sort descending, and return top N.
 * Eliminates the 3x duplicated pattern in dashboard.hooks.ts.
 */
export function aggregateTopEntities<T extends { total_base: number }>(
    items: T[],
    nameExtractor: (item: T) => string | null,
    limit = 10
): AggregatedEntity[] {
    const map: Record<string, number> = {};
    items.forEach((item) => {
        const name = nameExtractor(item);
        if (!name) return;
        map[name] = (map[name] || 0) + (Number(item.total_base) || 0);
    });

    return Object.entries(map)
        .sort(([, a], [, b]) => b - a)
        .slice(0, limit)
        .map(([name, amount], index) => ({
            name,
            amount: `Q${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            colorToken: COLOR_TOKENS[index % COLOR_TOKENS.length],
        }));
}

/**
 * Filter items by year using responded_at or created_at.
 */
export function filterByYear<T extends { responded_at?: string | null; created_at: string }>(
    items: T[],
    year: number
): T[] {
    return items.filter((item) => {
        const date = item.responded_at || item.created_at;
        return !!date && new Date(date).getFullYear() === year;
    });
}
