import React from 'react';
import { motion } from 'framer-motion';
import { Users, CheckCircle, TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';
import type { Department } from '../../types';

interface DepartmentOverviewProps {
    departments: Department[];
    onSelectDepartment?: (department: Department) => void;
}

export const DepartmentOverview: React.FC<DepartmentOverviewProps> = ({
    departments,
    onSelectDepartment,
}) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {departments.map((dept, index) => (
                <motion.div
                    key={dept.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                >
                    <Card
                        hover
                        padding="lg"
                        className="cursor-pointer relative overflow-hidden"
                        onClick={() => onSelectDepartment?.(dept)}
                    >
                        {/* Color Bar */}
                        <div
                            className="absolute top-0 left-0 w-full h-2"
                            style={{ backgroundColor: dept.color }}
                        />

                        <div className="pt-2">
                            <h3 className="text-lg font-bold text-secondary-900 mb-4">
                                {dept.name}
                            </h3>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-secondary-600">
                                        <Users className="w-4 h-4" />
                                        <span className="text-sm">الموظفون</span>
                                    </div>
                                    <span className="text-xl font-bold text-secondary-900">
                                        {dept.employeeCount}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-secondary-600">
                                        <CheckCircle className="w-4 h-4" />
                                        <span className="text-sm">التقارير</span>
                                    </div>
                                    <span className="text-xl font-bold text-secondary-900">
                                        {dept.reportCount}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-secondary-600">
                                        <TrendingUp className="w-4 h-4" />
                                        <span className="text-sm">معدل الحل</span>
                                    </div>
                                    <span className="text-xl font-bold text-accent">
                                        {dept.solvedRate}%
                                    </span>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="mt-4">
                                <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${dept.solvedRate}%` }}
                                        transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
                                        className="h-full rounded-full"
                                        style={{ backgroundColor: dept.color }}
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            ))}
        </div>
    );
};
