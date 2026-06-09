import { useRef } from 'react';
import { clsx } from 'clsx';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/card/Card';
import { useStatCardAnimation, statCardVariants } from './StatCard.animations';
import './StatCard.styles.css';

import type { StatCardProps } from './StatCard.types';

export function StatCard({ title, value, icon: Icon, tone = 'emerald', trend, isPositive, variant = 'default', headerRight, trendText }: StatCardProps) {
    const valueRef = useRef<HTMLParagraphElement>(null);
    const hasTrend = trend !== undefined && trend !== null;

    const [mainTitle, ...subTitleParts] = title.split('\n');
    const subTitle = subTitleParts.join(' ');

    // Counter animation
    useStatCardAnimation(valueRef, value);

    return (
        <motion.div
            variants={statCardVariants}
            whileHover="hover"
            whileTap="tap"
            style={{ borderRadius: 'var(--card-radius-level-1)', height: '100%' }} // Match Card radius for shadow
        >
            <Card className={clsx('stat-card', variant === 'main' && 'stat-card--main')}>
                <div className="stat-card-main">
                    {/* Header: title(s) left, icon right */}
                    <div className={clsx('stat-card-header', variant === 'main' && 'stat-card-header--main')}>
                        {/* Icon for MAIN variant (Left) */}
                        {variant === 'main' && (
                            <div className={clsx('stat-card-icon-bg', `stat-card-icon-bg--${tone}`)}>
                                <Icon size={22} />
                            </div>
                        )}

                        <div className="stat-card-title-group">
                            <h3>{mainTitle}</h3>
                            {subTitle && <span className="stat-card-subtitle">{subTitle}</span>}
                        </div>

                        <div className="stat-card-header-actions">
                            {/* Icon for DEFAULT variant (Right) */}
                            {variant !== 'main' && (
                                <div className={clsx('stat-card-icon-bg', `stat-card-icon-bg--${tone}`)}>
                                    <Icon size={22} />
                                </div>
                            )}
                            {headerRight && <div className="stat-card-header-right">{headerRight}</div>}
                        </div>
                    </div>

                    {/* Value + trend */}
                    <div className="stat-card-bottom">
                        <p ref={valueRef} className={clsx(variant === 'main' ? 'text-5xl' : 'text-5xl')}>
                            {value}
                        </p>
                        {hasTrend && (
                            <div className="stat-card-trend-group">
                                <span className={clsx(
                                    'stat-card-trend',
                                    isPositive ? 'stat-card-trend--up' : 'stat-card-trend--down'
                                )}>
                                    {isPositive
                                        ? <TrendingUp size={14} />
                                        : <TrendingDown size={14} />
                                    }
                                    {Math.abs(trend)}%
                                </span>
                                {trendText && <span className="stat-card-trend-text">{trendText}</span>}
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}
