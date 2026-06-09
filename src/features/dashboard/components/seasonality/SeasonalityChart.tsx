import { useRef, useState, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { motion, useSpring } from 'motion/react';
import { AnimatedNumber } from '@/components/ui/animated-number/AnimatedNumber';
import { Card } from '@/components/ui/card/Card';
import './SeasonalityChart.styles.css';

import type { SeasonalityChartProps } from './SeasonalityChart.types';

export interface SeasonalityChartRef {
    playEntry: () => void;
    containerEl: HTMLDivElement | null;
}

export const SeasonalityChart = forwardRef<SeasonalityChartRef, SeasonalityChartProps>(({ data, isLoading }, ref) => {
    const [selectedMonth, setSelectedMonth] = useState<string>('');
    const containerRef = useRef<HTMLDivElement>(null);
    const barsRef = useRef<HTMLDivElement>(null);

    // Drag-to-scroll state
    const isDragging = useRef(false);
    const startX = useRef(0);
    const scrollLeftStart = useRef(0);
    const hasDragged = useRef(false);

    useImperativeHandle(ref, () => ({
        playEntry: () => { }, // No-op
        get containerEl() { return containerRef.current; }
    }));

    // Set default selected month to current month on mount
    useEffect(() => {
        const currentMonthIndex = new Date().getMonth(); // 0-11
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        setSelectedMonth(months[currentMonthIndex]);
    }, []);

    // Auto-scroll to center the active month in view
    useEffect(() => {
        if (!selectedMonth || !barsRef.current) return;
        const container = barsRef.current;
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const monthIndex = months.indexOf(selectedMonth);
        if (monthIndex === -1) return;

        // Small delay to ensure bars are rendered
        requestAnimationFrame(() => {
            const barElements = container.querySelectorAll('[data-month]');
            const activeBar = barElements[monthIndex] as HTMLElement | undefined;
            if (!activeBar) return;

            const containerWidth = container.clientWidth;
            const barLeft = activeBar.offsetLeft;
            const barWidth = activeBar.offsetWidth;
            const scrollTarget = barLeft - (containerWidth / 2) + (barWidth / 2);

            container.scrollTo({ left: Math.max(0, scrollTarget), behavior: 'smooth' });
        });
    }, [selectedMonth]);

    // Drag-to-scroll handlers for desktop
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        const el = barsRef.current;
        if (!el) return;
        isDragging.current = true;
        hasDragged.current = false;
        startX.current = e.pageX - el.offsetLeft;
        scrollLeftStart.current = el.scrollLeft;
        el.style.cursor = 'grabbing';
    }, []);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!isDragging.current) return;
        const el = barsRef.current;
        if (!el) return;
        e.preventDefault();
        const x = e.pageX - el.offsetLeft;
        const walk = x - startX.current;
        if (Math.abs(walk) > 3) hasDragged.current = true;
        el.scrollLeft = scrollLeftStart.current - walk;
    }, []);

    const handleMouseUp = useCallback(() => {
        isDragging.current = false;
        const el = barsRef.current;
        if (el) el.style.cursor = 'grab';
    }, []);

    const handleMouseLeave = useCallback(() => {
        isDragging.current = false;
        const el = barsRef.current;
        if (el) el.style.cursor = 'grab';
    }, []);

    const selectedValue = data.points?.find(p => p.month === selectedMonth)?.value || 0;
    // Animate the number smoothly when selection changes
    const animatedValue = useSpring(selectedValue, { stiffness: 100, damping: 20 });

    useEffect(() => {
        animatedValue.set(selectedValue);
    }, [selectedValue, animatedValue]);

    const maxY = data.maxY || 1;

    // Formato compacto: solo millones se abrevian (1.2M)
    const formatCompact = (v: number): string => {
        if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
        return v.toLocaleString('es-GT', { maximumFractionDigits: 0 });
    };

    return (
        <Card as="article" className="seasonality-card" >
            <div ref={containerRef}>
                <header className="seasonality-card-header">
                    <h3>Ingresos mensuales</h3>
                </header>

                <div
                    className="chart-area"
                    ref={barsRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseLeave}
                >
                    <div className="flex items-end gap-2 h-full w-max min-w-full">
                        {isLoading ? (
                            <div className="w-full h-full flex items-center justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                            </div>
                        ) : (
                            data.points?.map((point) => {
                                const isSelected = point.month === selectedMonth;
                                // Altura máxima de barras: 95% del contenedor
                                const maxBarPercent = 95;
                                const heightPercent = Math.max((point.value / maxY) * maxBarPercent, 0);

                                return (
                                    <div
                                        key={point.month}
                                        data-month={point.month}
                                        className="flex flex-col items-center justify-end h-full min-w-[100px] w-auto px-2 gap-3 relative group cursor-grab active:cursor-grabbing shrink-0"
                                        onClick={() => {
                                            if (!hasDragged.current) setSelectedMonth(point.month);
                                        }}
                                    >

                                        {/* Bar Column */}
                                        <div className="w-full flex flex-col items-center justify-end relative h-full">
                                            {/* Track (Background with pattern) */}
                                            <div className="bar-track w-full mx-auto" />

                                            {/* Body (Foreground fill) */}
                                            <div
                                                className={`bar-fill w-full mx-auto transition-all duration-300 ease-in-out ${isSelected ? 'bar-fill--active' : ''}`}
                                                style={{
                                                    height: `${heightPercent}%`,
                                                    background: isSelected
                                                        ? 'var(--primary)'
                                                        : 'var(--bg-primary)'
                                                }}
                                            >
                                                {/* Internal Value Label (Pill Style) */}
                                                {isSelected && (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className="bar-value-pill"
                                                    >
                                                        Q<AnimatedNumber
                                                            value={animatedValue}
                                                            format={formatCompact}
                                                        />
                                                    </motion.div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Month Label */}
                                        <div className="relative w-full h-[28px] flex items-center justify-center">
                                            <span
                                                className={`relative z-10 text-base font-medium transition-colors duration-200 ${isSelected
                                                    ? 'text-(--primary)'
                                                    : 'text-(--label-secondary) group-hover:text-(--label-primary)'
                                                    }`}
                                            >
                                                {point.month}
                                            </span>

                                            {/* Animated Pill Background */}
                                            {isSelected && (
                                                <motion.div
                                                    layoutId="activeMonthPill"
                                                    className="active-month-pill-bg"
                                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
});

SeasonalityChart.displayName = 'SeasonalityChart';
