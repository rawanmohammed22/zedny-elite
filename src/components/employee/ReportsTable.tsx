import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, AlertCircle, MoreHorizontal, FileText } from 'lucide-react';
import type { Report } from '../../types';

interface ReportsTableProps {
    reports: Report[];
    onSelectReport: (report: Report) => void;
}

export const ReportsTable: React.FC<ReportsTableProps> = ({
    reports,
    onSelectReport,
}) => {
    const getStatusColor = (status: Report['status']) => {
        switch (status) {
            case 'solved':
                return 'bg-green-50 text-green-700 border-green-100';
            case 'pending':
                return 'bg-yellow-50 text-yellow-700 border-yellow-100';
            case 'unresolved':
                return 'bg-red-50 text-red-700 border-red-100';
            default:
                return 'bg-secondary-50 text-secondary-700 border-secondary-100';
        }
    };

    const getPriorityColor = (priority: Report['priority']) => {
        switch (priority) {
            case 'high':
                return 'text-red-600 bg-red-50';
            case 'medium':
                return 'text-orange-600 bg-orange-50';
            case 'low':
                return 'text-blue-600 bg-blue-50';
            default:
                return 'text-secondary-600 bg-secondary-50';
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-secondary-50 border-b border-secondary-200">
                    <tr>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-secondary-500 uppercase tracking-wider">Report</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-secondary-500 uppercase tracking-wider">Customer</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-secondary-500 uppercase tracking-wider">Date</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-secondary-500 uppercase tracking-wider">Priority</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-secondary-500 uppercase tracking-wider">Status</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-secondary-500 uppercase tracking-wider">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                    {reports.map((report) => (
                        <motion.tr
                            key={report.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            whileHover={{ backgroundColor: 'rgba(248, 250, 252, 0.5)' }}
                            className="group transition-colors"
                        >
                            <td className="py-4 px-4">
                                <div>
                                    <p className="text-sm font-medium text-secondary-900 line-clamp-1">{report.title}</p>
                                    <p className="text-xs text-secondary-500 font-mono mt-0.5">#{report.id.slice(0, 8)}</p>
                                </div>
                            </td>
                            <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-primary-100 text-primary flex items-center justify-center text-xs font-bold">
                                        {report.customerName.charAt(0)}
                                    </div>
                                    <span className="text-sm text-secondary-700">{report.customerName}</span>
                                </div>
                            </td>
                            <td className="py-4 px-4 text-sm text-secondary-600">
                                {new Date(report.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-4">
                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getPriorityColor(report.priority)}`}>
                                    {report.priority}
                                </span>
                            </td>
                            <td className="py-4 px-4">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(report.status)}`}>
                                    {report.status === 'solved' && <CheckCircle className="w-3 h-3 mr-1" />}
                                    {report.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                    {report.status === 'unresolved' && <AlertCircle className="w-3 h-3 mr-1" />}
                                    <span className="capitalize">{report.status}</span>
                                </span>
                            </td>
                            <td className="py-4 px-4">
                                <button
                                    onClick={() => onSelectReport(report)}
                                    className="p-1.5 text-secondary-400 hover:text-primary hover:bg-primary-50 rounded transition-colors"
                                >
                                    <MoreHorizontal className="w-4 h-4" />
                                </button>
                            </td>
                        </motion.tr>
                    ))}

                    {reports.length === 0 && (
                        <tr>
                            <td colSpan={6} className="py-12 text-center">
                                <div className="flex flex-col items-center justify-center text-secondary-400">
                                    <div className="w-12 h-12 bg-secondary-50 rounded-full flex items-center justify-center mb-3">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <p>No reports found matching your criteria</p>
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};
