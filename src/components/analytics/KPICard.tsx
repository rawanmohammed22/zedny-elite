import React from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from '../ui/Card';

interface KPICardProps {
    label: string;
    value: number | string;
    icon: LucideIcon;
    color?: 'primary' | 'accent' | 'orange' | 'purple' | 'blue';
    trend?: 'up' | 'down' | 'stable';
    change?: number;
}

const colorStyles = {
    primary: {
        bg: 'bg-primary-50',
        text: 'text-primary',
        icon: 'text-primary-600',
    },
    accent: {
        bg: 'bg-accent-50',
        text: 'text-accent-600',
        icon: 'text-accent-600',
    },
    orange: {
        bg: 'bg-warning-50',
        text: 'text-warning-600',
        icon: 'text-warning-600',
    },
    purple: {
        bg: 'bg-purple-50',
        text: 'text-purple-600',
        icon: 'text-purple-600',
    },
    blue: {
        bg: 'bg-blue-50',
        text: 'text-blue-600',
        icon: 'text-blue-600',
    },
};

export const KPICard: React.FC<KPICardProps> = ({
    label,
    value,
    icon: Icon,
    color = 'primary',
    trend,
    change,
}) => {
    const styles = colorStyles[color];

    const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
    const trendColor = trend === 'up' ? 'text-accent-600' : trend === 'down' ? 'text-red-500' : 'text-secondary-400';

    return (
        <Card padding="md" hover>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-secondary-600 mb-1">
                        {label}
                    </p>
                    <motion.p
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className={`text-3xl font-semibold ${styles.text}`}
                    >
                        {value}
                    </motion.p>

                    {trend && change !== undefined && (
                        <div className="flex items-center gap-1.5 mt-2">
                            <TrendIcon className={`w-4 h-4 ${trendColor}`} />
                            <span className={`text-sm font-medium ${trendColor}`}>
                                {change}%
                            </span>
                            <span className="text-xs text-secondary-500">vs last period</span>
                        </div>
                    )}
                </div>

                <div className={`p-3 rounded-lg ${styles.bg}`}>
                    <Icon className={`w-6 h-6 ${styles.icon}`} />
                </div>
            </div>
        </Card>
    );
};
