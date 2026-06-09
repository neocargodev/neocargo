import { clsx } from 'clsx';
import { motion } from 'motion/react';
import { Card } from '@/components/ui/card/Card';
import { statCardVariants } from './StatCard.animations';
import './StatCard.styles.css';

interface BaseKpiCardProps {
    children: React.ReactNode;
    className?: string;
}

export function BaseKpiCard({ children, className }: BaseKpiCardProps) {
    return (
        <motion.div
            variants={statCardVariants}
            whileHover="hover"
            whileTap="tap"
            style={{ borderRadius: 'var(--card-radius-level-1)', height: '100%' }}
        >
            <Card className={clsx('stat-card', className)}>
                {children}
            </Card>
        </motion.div>
    );
}
