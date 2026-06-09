import { RefObject } from 'react';

// Interfaces preserved to avoid breaking TS in DashboardScreen
interface AnimComponentRef {
    playEntry: () => void;
    containerEl: HTMLDivElement | null;
}

interface DashboardRefs {
    containerRef: RefObject<HTMLDivElement | null>;
    overlayRef: RefObject<HTMLDivElement | null>;
    sidebarRef: RefObject<HTMLElement | null>;
    topbarRef: RefObject<HTMLDivElement | null>;
    kpiRef: RefObject<HTMLDivElement | null>;
    chartRef: RefObject<AnimComponentRef | null>;
    brandsRef: RefObject<AnimComponentRef | null>;
    activityRef: RefObject<AnimComponentRef | null>;
}

/**
 * Orchestration disabled for debugging/performance.
 * Now it's a pass-through that immediately signals completion.
 */
export function useDashboardOrchestration(
    _refs: DashboardRefs,
    isLoading: boolean,
    onComplete?: () => void
) {
    // Immediately signal completion so any dependent UI (like mobile nav) shows up
    if (!isLoading && onComplete) {
        onComplete();
    }
}
