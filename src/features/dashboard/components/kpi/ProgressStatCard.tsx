import { useRef } from 'react';
import { clsx } from 'clsx';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { BaseKpiCard } from './BaseKpiCard';
import { useStatCardAnimation } from './StatCard.animations';
import type { StatCardProps } from './StatCard.types';

export interface ProgressStatCardProps extends StatCardProps {
    progressPercentage: number;
}

export function ProgressStatCard({ title, value, icon: Icon, tone = 'violet', trend, isPositive, trendText }: ProgressStatCardProps) {
    const valueRef = useRef<HTMLParagraphElement>(null);
    const hasTrend = trend !== undefined && trend !== null;

    const [mainTitle, ...subTitleParts] = title.split('\n');
    const subTitle = subTitleParts.join(' ');

    useStatCardAnimation(valueRef, value);

    return (
        <BaseKpiCard className="stat-card--progress">
            <div className="stat-card-main">
                <div className="stat-card-header">
                    <div className="stat-card-title-group">
                        <h3>{mainTitle}</h3>
                        {subTitle && <span className="stat-card-subtitle">{subTitle}</span>}
                    </div>

                    <div className="stat-card-header-actions">
                        <div className={clsx('stat-card-icon-bg', `stat-card-icon-bg--${tone}`)}>
                            <Icon size={22} />
                        </div>
                    </div>
                </div>

                <div className="stat-card-bottom">
                    <p ref={valueRef} className="text-3xl">
                        {value}
                    </p>
                    {hasTrend && (
                        <div className="stat-card-trend-group">
                            <span className={clsx(
                                'stat-card-trend',
                                isPositive ? 'stat-card-trend--up' : 'stat-card-trend--down'
                            )}>
                                {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                {Math.abs(trend ?? 0)}%
                            </span>
                            {trendText && <span className="stat-card-trend-text">{trendText}</span>}
                        </div>
                    )}
                </div>
            </div>
        </BaseKpiCard>
    );
}
