import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Card } from '../ui/Card';
import type { ChartDataPoint } from '../../types';

interface TrendChartProps {
    data: ChartDataPoint[];
    type?: 'line' | 'bar' | 'pie';
    title: string;
    dataKey: string;
    xAxisKey?: string;
    color?: string;
}

const COLORS = ['#4F46E5', '#22C55E', '#F59E0B', '#EC4899', '#8B5CF6', '#3B82F6'];

export const TrendChart: React.FC<TrendChartProps> = ({
    data,
    type = 'line',
    title,
    dataKey,
    xAxisKey = 'name',
    color = '#4F46E5',
}) => {
    const renderChart = () => {
        switch (type) {
            case 'bar':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis dataKey={xAxisKey} stroke="#64748B" />
                            <YAxis stroke="#64748B" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#FFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '8px',
                                }}
                            />
                            <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );

            case 'pie':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey={dataKey}
                                nameKey={xAxisKey}
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label
                            >
                                {data.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#FFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '8px',
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                );

            default: // line
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis dataKey={xAxisKey} stroke="#64748B" />
                            <YAxis stroke="#64748B" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#FFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '8px',
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey={dataKey}
                                stroke={color}
                                strokeWidth={3}
                                dot={{ fill: color, r: 5 }}
                                activeDot={{ r: 7 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                );
        }
    };

    return (
        <Card>
            <h3 className="text-lg font-semibold text-secondary-900 mb-4">{title}</h3>
            {renderChart()}
        </Card>
    );
};
