import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity,
    Bell,
    MessageSquare,
    Zap,
    LifeBuoy,
    Clock,
    AlertCircle,
    ChevronRight,
    Search,
    User,
    CheckCircle2,
    Calendar,
    ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/ui/Card';
import { useReports } from '../contexts/ReportContext';
import { ENDPOINTS } from '../config';

export const EmployeeDashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { reports, loading: reportsLoading } = useReports();
    const [stats, setStats] = useState<any>(null);

    // Fetch real-time stats from backend
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch(ENDPOINTS.STATS);
                const data = await res.json();
                setStats(data);
            } catch (e) {
                console.error('Failed to fetch stats:', e);
            }
        };
        fetchStats();
        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, []);

    // Filter reports for this employee's department
    const myDeptReports = reports.filter(r => r.department === user?.department);
    const pendingReports = myDeptReports.filter(r => r.status === 'pending');

    return (
        <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
            {/* Background Glows */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-[-5%] left-[-5%] w-[800px] h-[800px] bg-indigo-900/10 rounded-full blur-[150px]" />
            </div>

            {/* Glass Header */}
            <header className="sticky top-0 z-50 border-b border-white/5 bg-[#020617]/70 backdrop-blur-2xl">
                <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Activity className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-black text-white tracking-tight uppercase">
                                Specialist Queue
                            </h1>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">{user?.department} DEPARTMENT</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-4 py-2 w-64 focus-within:bg-white/10 transition-all">
                            <Search className="w-4 h-4 text-gray-500" />
                            <input type="text" placeholder="Search my queue..." className="bg-transparent border-none outline-none text-xs w-full placeholder-gray-600" />
                        </div>

                        <div className="h-8 w-[1px] bg-white/5" />

                        <div className="flex items-center gap-3 hover:bg-white/5 p-1 rounded-full pr-4 transition-colors cursor-pointer">
                            <img src={user?.avatar} className="w-8 h-8 rounded-full border border-indigo-500/30" alt="Specialist" />
                            <div className="hidden md:block">
                                <p className="text-xs font-bold text-white">{user?.name}</p>
                                <button onClick={logout} className="text-[9px] text-indigo-400 font-bold uppercase tracking-tighter">Sign Out</button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative z-10 max-w-[1600px] mx-auto px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Left Column: Metrics & Quick Actions (4 cols) */}
                    <div className="lg:col-span-4 space-y-6">
                        <Card className="bg-gradient-to-br from-indigo-600 to-purple-700 !p-8 !rounded-[2.5rem] border-none shadow-2xl shadow-indigo-600/20 relative overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                            <div className="relative z-10">
                                <h2 className="text-white/80 text-xs font-black uppercase tracking-widest mb-2">Queue Health</h2>
                                <div className="text-5xl font-black text-white mb-6 tracking-tighter">{pendingReports.length}</div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-xs text-white/70">
                                        <span className="flex items-center gap-2 italic">
                                            <Clock className="w-3.5 h-3.5" />
                                            Avg Wait Time
                                        </span>
                                        <span className="font-bold text-white">{stats?.avg_wait_time || '0m'}</span>
                                    </div>
                                    <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                                        <div className="h-full bg-white" style={{ width: `${Math.min((stats?.escalation_rate || 0) * 2, 100)}%` }} />
                                    </div>
                                </div>

                                <button className="w-full mt-8 py-3.5 bg-white text-indigo-600 rounded-2xl font-black text-sm shadow-xl shadow-black/10 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                                    Next Active Incident
                                    <ArrowUpRight className="w-4 h-4" />
                                </button>
                            </div>
                        </Card>

                        <div className="grid grid-cols-2 gap-4">
                            <Card className="bg-[#0F172A]/80 border-white/5 !p-6 !rounded-3xl">
                                <CheckCircle2 className="w-5 h-5 text-green-400 mb-3" />
                                <div className="text-2xl font-black text-white tracking-tight">
                                    {myDeptReports.filter(r => r.status === 'solved').length}
                                </div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Solved Today</div>
                            </Card>
                            <Card className="bg-[#0F172A]/80 border-white/5 !p-6 !rounded-3xl">
                                <AlertCircle className="w-5 h-5 text-amber-400 mb-3" />
                                <div className="text-2xl font-black text-white tracking-tight">{stats?.escalation_rate || 0}%</div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Escalation Rate</div>
                            </Card>
                        </div>
                    </div>

                    {/* Right Column: Assigned Queue (8 cols) */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <h2 className="text-xl font-black text-white tracking-tight">Priority Escalations</h2>
                            <div className="flex items-center gap-3">
                                <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-gray-500 border border-white/10 uppercase tracking-widest cursor-pointer hover:bg-white/10 transition-colors">Sort by Urgency</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {myDeptReports.length > 0 ? (
                                myDeptReports.map((report, idx) => (
                                    <motion.div
                                        key={report.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                    >
                                        <Card
                                            onClick={() => navigate(`/reports/${report.id}`)}
                                            className="bg-[#0F172A]/50 border-white/5 !p-0 !rounded-[2rem] hover:bg-indigo-500/5 hover:border-indigo-500/30 transition-all group overflow-hidden"
                                        >
                                            <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-white/5">
                                                <div className="p-8 md:w-3/4">
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <div className={`w-2 h-2 rounded-full ${report.priority === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-amber-500'}`} />
                                                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{report.priority} PRIORITY</span>
                                                        <span className="text-[11px] text-gray-700 font-mono">•</span>
                                                        <span className="text-[10px] text-gray-500 font-bold">{new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">{report.title}</h3>
                                                    <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed mb-6">{report.description}</p>

                                                    <div className="flex items-center gap-2">
                                                        <div className="flex -space-x-2">
                                                            <div className="w-6 h-6 rounded-full bg-indigo-500 border-2 border-[#020617] flex items-center justify-center text-[8px] font-bold">AI</div>
                                                            <div className="w-6 h-6 rounded-full bg-purple-500 border-2 border-[#020617] flex items-center justify-center text-[8px] font-bold">Z</div>
                                                        </div>
                                                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">AI Attempted Resolve (3x)</span>
                                                    </div>
                                                </div>

                                                <div className="p-8 md:w-1/4 flex flex-col justify-between bg-white/[0.01]">
                                                    <div className="text-center md:text-left mb-6 md:mb-0">
                                                        <div className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Customer</div>
                                                        <div className="text-sm font-bold text-white mb-0.5">{report.customerName}</div>
                                                        <div className="text-[10px] text-gray-600 font-mono">{report.customerId}</div>
                                                    </div>

                                                    <button className="w-full py-3 bg-white/5 hover:bg-indigo-600 text-gray-300 hover:text-white rounded-xl text-xs font-black transition-all border border-white/5 hover:border-indigo-500 group-hover:shadow-lg group-hover:shadow-indigo-500/10">
                                                        TAKE ACTION
                                                    </button>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                ))
                            ) : (
                                <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[2rem]">
                                    <LifeBuoy className="w-12 h-12 text-gray-800 mx-auto mb-4 opacity-20" />
                                    <p className="text-gray-500 font-bold">Your queue is empty. Relax or help others! ☕</p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};
