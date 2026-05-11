import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Clock, CheckCircle2, UserCheck } from 'lucide-react';

interface DeptData {
    name: string;
    count: number;
    ai_success_rate: number;
    avg_time: string;
}

interface Props {
    departments: DeptData[];
}

export const DepartmentHealthGrid: React.FC<Props> = ({ departments }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {departments.map((dept, idx) => (
                <motion.div
                    key={dept.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative group cursor-pointer"
                >
                    <div className="bg-[#0F172A]/60 border border-white/5 rounded-3xl p-5 hover:border-indigo-500/30 transition-all backdrop-blur-sm group-hover:translate-y-[-2px]">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                    <Activity className="w-5 h-5 text-indigo-400" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white capitalize">{dept.name}</h4>
                                    <p className="text-[10px] text-gray-500 font-mono">{dept.count} ACTIVE TICKETS</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold text-indigo-400">{dept.ai_success_rate}%</div>
                                <div className="text-[9px] text-gray-500 uppercase font-bold tracking-tighter">AI SUCCESS</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-white/5 rounded-xl p-2.5">
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mb-1">
                                    <Clock className="w-3 h-3 text-amber-500" />
                                    Avg Handling
                                </div>
                                <div className="text-xs font-bold text-white tracking-widest">{dept.avg_time}</div>
                            </div>
                            <div className="bg-white/5 rounded-xl p-2.5">
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mb-1">
                                    <UserCheck className="w-3 h-3 text-emerald-500" />
                                    Experts Online
                                </div>
                                <div className="text-xs font-bold text-white">4 ACTIVE</div>
                            </div>
                        </div>

                        <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${dept.ai_success_rate}%` }}
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                            />
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
};
