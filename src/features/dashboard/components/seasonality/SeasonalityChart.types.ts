
export interface SeasonalitySeries {
    month: string;
    value: number;
    tooltip?: string;
}

export interface SeasonalityChartProps {
    data: {
        points: SeasonalitySeries[];
        maxY?: number;
    };
    isLoading?: boolean;
}
