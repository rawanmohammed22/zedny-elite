import React from 'react';
import { motion } from 'framer-motion';
import { Users, Mail, Briefcase, Calendar, MoreHorizontal, Star } from 'lucide-react';
import type { User } from '../../types';

interface EmployeeManagementProps {
    employees: User[];
}

const departmentConfig = {
    tech: { label: 'Tech & Dev', color: 'bg-blue-500', text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    media: { label: 'Media Prod', color: 'bg-pink-500', text: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
    content: { label: 'Content', color: 'bg-purple-500', text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    commercial: { label: 'Commercial', color: 'bg-orange-500', text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
};

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({
    employees
}) => {
    return (
        <div>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                        Team & Staff
                    </h2>
                    <p className="text-gray-400 text-sm">Manage your department members and permissions</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-indigo-500/25">
                        Add New Member
                    </button>
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-300">
                        <Users className="w-4 h-4 text-indigo-400" />
                        <span className="font-semibold text-white">{employees.length}</span>
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-medium ml-1">Active Members</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {employees.map((employee, index) => {
                    const deptStyle = employee.department && departmentConfig[employee.department]
                        ? departmentConfig[employee.department]
                        : { label: 'General', color: 'bg-gray-500', text: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20' };

                    return (
                        <motion.div
                            key={employee.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/[0.02] rounded-2xl border border-white/10 group-hover:border-indigo-500/30 transition-all duration-300 backdrop-blur-sm" />

                            <div className="relative p-6">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="relative">
                                        <div className={`absolute -inset-2 rounded-full blur opacity-20 ${deptStyle.color}`} />
                                        <img
                                            src={employee.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${employee.name}`}
                                            alt={employee.name}
                                            className="relative w-16 h-16 rounded-full border-2 border-[#0F172A] shadow-xl"
                                        />
                                        <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-[#0F172A] rounded-full" />
                                    </div>
                                    <button className="text-gray-500 hover:text-white transition-colors">
                                        <MoreHorizontal className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="mb-6">
                                    <h3 className="text-lg font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">
                                        {employee.name}
                                    </h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                                        <Mail className="w-3.5 h-3.5" />
                                        <span className="truncate max-w-[180px]">{employee.email}</span>
                                    </div>

                                    {employee.department && (
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${deptStyle.bg} ${deptStyle.text} ${deptStyle.border} border`}>
                                            <Briefcase className="w-3 h-3" />
                                            {deptStyle.label}
                                        </span>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5" />
                                        <span>Joined {new Date(employee.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-amber-400">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        <span className="font-medium text-white">4.9</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};
