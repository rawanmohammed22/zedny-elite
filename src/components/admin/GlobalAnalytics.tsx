import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from '../ui/Card';
import { TrendChart } from '../analytics/TrendChart';
import type { ChartDataPoint } from '../../types';

interface GlobalAnalyticsProps {
    departmentData: ChartDataPoint[];
    weeklyData: ChartDataPoint[];
}

export const GlobalAnalytics: React.FC<GlobalAnalyticsProps> = ({
    departmentData,
    weeklyData,
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Performance */}
            <Card>
                <h3 className="text-lg font-semibold text-secondary-900 mb-4">
                    أداء الأقسام
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={departmentData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" stroke="#64748B" />
                        <YAxis stroke="#64748B" />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#FFF',
                                border: '1px solid #E2E8F0',
                                borderRadius: '8px',
                            }}
                        />
                        <Legend />
                        <Bar dataKey="solved" fill="#22C55E" name="تم الحل" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="pending" fill="#F59E0B" name="قيد الانتظار" radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            {/* Weekly Trends */}
            <TrendChart
                data={weeklyData}
                title="اتجاهات الأسبوع"
                dataKey="reports"
                type="line"
                color="#4F46E5"
            />
        </div>
    );
};
