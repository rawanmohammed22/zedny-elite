import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Activity,
    Search,
    Zap,
    ShieldCheck,
    Clock,
    Download
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/ui/Card';
import { useReports } from '../contexts/ReportContext';
import { EscalationControlPanel } from '../components/admin/EscalationControlPanel';
import { AILogsPanel } from '../components/admin/AILogsPanel';
import { ChatTranscript } from '../components/admin/ChatTranscript';
import { ENDPOINTS } from '../config';

export const AdminDashboard: React.FC = () => {
    const { user } = useAuth();
    const { reports } = useReports();
    const [stats, setStats] = useState<any>(null);
    const [analysisContent, setAnalysisContent] = useState<string | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'logic' | 'transcript'>('transcript');

    const cleanText = (text: string) => {
        if (!text) return '';
        // More robust cleaning for the table view (strip markdown for scannability)
        return text
            .replace(/#{1,6}\s/g, '') // Remove headers
            .replace(/\*\*/g, '')      // Remove bold
            .replace(/__+/g, '')       // Remove underlines (often used for dividers)
            .replace(/- /g, '• ')      // Convert bullet points to dots
            .replace(/\n\s*\n/g, ' ')  // Collapse paragraphs
            .trim();
    };

    const filteredReports = reports.filter(r =>
        r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const updateReportStatus = async (reportId: string, newStatus: string) => {
        try {
            const res = await fetch(`${ENDPOINTS.REPORTS}/${reportId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                const statsRes = await fetch(ENDPOINTS.STATS);
                const statsData = await statsRes.json();
                setStats(statsData);
            }
        } catch (error) {
            console.error("Status update failed", error);
        }
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const statsRes = await fetch(ENDPOINTS.STATS);
                const statsData = await statsRes.json();
                setStats(statsData);
            } catch (error) {
                console.error("Dashboard data sync failed", error);
            }
        };
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 10000); // 10s Live Sync
        return () => clearInterval(interval);
    }, []);

    const runSmartAnalysis = async () => {
        setAnalyzing(true);
        try {
            const res = await fetch(ENDPOINTS.ANALYSIS);
            const data = await res.json();
            setAnalysisContent(data.analysis);
        } catch (e) {
            console.error("AI Analysis failed", e);
        } finally {
            setAnalyzing(false);
        }
    };

    const selectedReport = reports.find(r => r.id === selectedReportId);

    return (
        <div className="min-h-screen bg-[#020617] text-slate-100 font-sans overflow-x-hidden selection:bg-indigo-500/40">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(79,70,229,0.1)_0%,transparent_60%)]" />
            </div>

            <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/95 backdrop-blur-2xl">
                <div className="max-w-[1700px] mx-auto px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-5">
                        <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/40">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight">Admin Operations</h1>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-[10px] text-gray-500 uppercase font-black">Live Data Sync</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-4 bg-white/10 px-5 py-2.5 rounded-2xl border border-white/20 group focus-within:border-indigo-500 transition-all shadow-inner">
                            <Search className="w-4 h-4 text-indigo-400" />
                            <input
                                type="text"
                                placeholder="Search all streams..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-transparent border-none outline-none text-[13px] w-64 placeholder:text-slate-500 font-bold text-white"
                            />
                        </div>
                        <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                            <span className="text-xs text-slate-300 font-black hidden md:block uppercase tracking-tighter">{user?.email || 'Administrator'}</span>
                            <img
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'Admin'}`}
                                className="w-9 h-9 rounded-xl border border-indigo-500/30 shadow-xl shadow-indigo-500/5 cursor-pointer hover:scale-105 transition-transform"
                                alt="Admin"
                            />
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative z-10 max-w-[1600px] mx-auto px-6 py-8 flex flex-col gap-8">

                {/* 1. Verified Real Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                    {stats?.kpis.map((kpi: any) => (
                        <Card key={kpi.label} className="!bg-slate-900 border border-white/10 !p-6 !rounded-[2rem] shadow-2xl transition-all hover:scale-[1.02] hover:border-indigo-500/50">
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-indigo-300 text-[10px] uppercase font-black tracking-[0.2em]">{kpi.label}</h4>
                                    <div className="p-1.5 bg-white/5 rounded-lg">
                                        <Activity className="w-3 h-3 text-indigo-400" />
                                    </div>
                                </div>
                                <div className="flex items-end justify-between">
                                    <span className="text-3xl font-black text-white tracking-tighter">{kpi.value}</span>
                                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black ${kpi.change >= 0 ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                                        {kpi.change >= 0 ? '↑' : '↓'} {Math.abs(kpi.change)}%
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                    {!stats && [1, 2, 3, 4, 5].map((i) => (
                        <Card key={i} className="!bg-slate-900 border-white/5 !p-6 !rounded-[2rem] animate-pulse">
                            <div className="h-3 w-20 bg-white/5 rounded mb-4" />
                            <div className="h-8 w-24 bg-white/5 rounded" />
                        </Card>
                    ))}
                </div>

                {/* 2. AI Intelligence Layer */}
                <Card className="!bg-gradient-to-br from-[#0F172A] to-[#1E293B] border border-indigo-500/30 !p-8 !rounded-[2rem] shadow-2xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/30">
                                <Activity className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Strategic Operations Analysis</h3>
                                <p className="text-xs text-indigo-200/60 font-medium">Deep AI insights processed from the last 30 escalations</p>
                            </div>
                        </div>
                        <div className="flex gap-3 no-print">
                            {analysisContent && (
                                <button
                                    onClick={() => window.print()}
                                    className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-black transition-all border border-white/10 flex items-center gap-3"
                                >
                                    <Download className="w-4 h-4" />
                                    Export PDF
                                </button>
                            )}
                            <button
                                onClick={runSmartAnalysis}
                                disabled={analyzing}
                                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white rounded-xl text-sm font-black transition-all shadow-lg shadow-indigo-600/40 flex items-center gap-3"
                            >
                                {analyzing ? <Clock className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                                {analyzing ? 'Processing Insights...' : 'Generate Real-Time Report'}
                            </button>
                        </div>
                    </div>
                    {analysisContent && (
                        <div className="mt-8 pt-8 border-t border-white/10 text-[15px] text-slate-100 font-medium leading-relaxed prose prose-invert max-w-none text-right" dir="rtl">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {analysisContent}
                            </ReactMarkdown>
                        </div>
                    )}
                </Card>

                {/* 3. Live Feed Table */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    <div className="xl:col-span-8 flex flex-col gap-6">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-xs font-black text-indigo-300 uppercase tracking-[0.3em]">Operational interaction Lifecycle</h3>
                            <div className="flex items-center gap-2">
                                <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 rounded-full text-[10px] font-black uppercase">Active Streams: {filteredReports.length}</span>
                            </div>
                        </div>

                        <Card className="!bg-[#0F172A] border border-white/10 !p-0 !rounded-[2.5rem] overflow-hidden shadow-2xl flex-1 flex flex-col min-h-[700px]">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-white/5 border-b border-white/10">
                                        <tr className="text-[11px] text-white uppercase font-black tracking-widest">
                                            <th className="px-8 py-6">Interaction Summary & User Insight</th>
                                            <th className="px-6 py-6 w-32">Track</th>
                                            <th className="px-6 py-6 w-40">Intelligence</th>
                                            <th className="px-8 py-6 text-right w-32">Timestamp</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/10">
                                        {filteredReports.map((report) => (
                                            <tr
                                                key={report.id}
                                                onClick={() => setSelectedReportId(report.id)}
                                                className={`hover:bg-indigo-500/10 cursor-pointer group transition-all duration-300 border-b border-white/5 last:border-0 ${selectedReportId === report.id ? 'bg-indigo-500/20' : ''}`}
                                            >
                                                <td className="px-8 py-8">
                                                    <div className="flex flex-col gap-3">
                                                        <div className="font-black text-xl text-white group-hover:text-indigo-400 transition-colors tracking-tight">
                                                            {cleanText(report.title)}
                                                        </div>
                                                        <div className="text-[14.5px] text-slate-50 leading-relaxed font-bold max-w-[700px] bg-slate-800 p-5 rounded-2xl border border-white/10 shadow-2xl overflow-hidden text-ellipsis line-clamp-3">
                                                            {cleanText(report.description)}
                                                        </div>
                                                        <div className="text-[11px] text-indigo-300 font-black tracking-[0.2em] uppercase flex items-center gap-3 mt-1">
                                                            <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.8)]" />
                                                            Customer ID: {report.customerId}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-8">
                                                    <span className="bg-slate-800 px-4 py-2 rounded-xl border border-white/10 text-[11px] font-black text-white uppercase tracking-widest shadow-lg">
                                                        {report.department}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-8">
                                                    <div className={`text-[11px] font-black px-5 py-2.5 rounded-full inline-flex items-center gap-2.5 border shadow-2xl
                                                        ${report.status === 'solved' ? 'text-green-400 bg-green-950/50 border-green-500/40' : 'text-amber-300 bg-amber-950/50 border-amber-500/40'}`}>
                                                        <span className={`w-3 h-3 rounded-full ${report.status === 'solved' ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.6)]' : 'bg-amber-400 animate-pulse shadow-[0_0_10px_rgba(251,191,36,0.6)]'}`} />
                                                        {report.status.toUpperCase()}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-8 text-right font-mono">
                                                    <div className="flex flex-col items-end gap-2">
                                                        <span className="text-base font-black text-white">{new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        <span className="text-[11px] text-slate-400 font-black uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded-md">{new Date(report.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>

                    <div className="xl:col-span-4 flex flex-col gap-6 sticky top-28">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-xs font-black text-indigo-300 uppercase tracking-[0.3em]">Intelligence & Strategy</h3>
                            {selectedReport && (
                                <div className="flex bg-white/10 p-1.5 rounded-xl border border-white/10 shadow-inner">
                                    <button
                                        onClick={() => setActiveTab('transcript')}
                                        className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${activeTab === 'transcript' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                                    >
                                        CHRONICLE
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('logic')}
                                        className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${activeTab === 'logic' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                                    >
                                        REASONING
                                    </button>
                                </div>
                            )}
                        </div>

                        {selectedReport ? (
                            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                                <Card className={`bg-[#0F172A] border-indigo-500/40 !p-6 !rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] ${activeTab === 'transcript' ? '!p-2' : ''}`}>
                                    <div className="flex items-center justify-between mb-8 px-4 pt-4">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/30">
                                                {activeTab === 'logic' ? <ShieldCheck className="w-5 h-5 text-indigo-400" /> : <Activity className="w-5 h-5 text-indigo-400" />}
                                            </div>
                                            <h4 className="font-black text-sm uppercase tracking-[0.2em] text-white">
                                                {activeTab === 'logic' ? 'Neural Verification' : 'Interaction Flow'}
                                            </h4>
                                        </div>
                                    </div>

                                    {activeTab === 'logic' ? (
                                        <div className="px-4 pb-4">
                                            <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-3xl p-6 mb-6">
                                                <div className="flex items-center gap-2 mb-4 text-indigo-400">
                                                    <ShieldCheck className="w-4 h-4" />
                                                    <span className="text-[11px] font-black uppercase tracking-widest">Selected Report Analysis</span>
                                                </div>
                                                <div className="text-right leading-relaxed text-[14px] text-slate-200 prose prose-invert max-w-none" dir="rtl">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {selectedReport.aiSummary || selectedReport.description}
                                                    </ReactMarkdown>
                                                </div>
                                            </div>

                                            <AILogsPanel
                                                logs={{
                                                    user_question: cleanText(selectedReport.description),
                                                    detected_intent: selectedReport.department.toUpperCase(),
                                                    confidence: 0.94,
                                                    search_query: selectedReport.title,
                                                    reason_for_escalation: selectedReport.assignedTo ? "AI logic requested human check after multi-turn variance." : "Automated resolution."
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <ChatTranscript history={selectedReport.history || []} />
                                    )}

                                    <div className="mt-8 pt-6 border-t border-white/10 px-4 pb-4 flex flex-col gap-4">
                                        {selectedReport.status !== 'solved' && (
                                            <button
                                                onClick={() => updateReportStatus(selectedReport.id, 'solved')}
                                                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 group"
                                            >
                                                <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                MARK AS SOLVED
                                            </button>
                                        )}
                                        <EscalationControlPanel />
                                    </div>
                                </Card>
                            </motion.div>
                        ) : (
                            <Card className="bg-[#0F172A]/30 border-white/5 !p-12 !rounded-[2.5rem] border-dashed flex flex-col items-center justify-center text-center">
                                <Activity className="w-10 h-10 text-gray-800 mb-6 animate-pulse" />
                                <h4 className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Awaiting Stream Selection</h4>
                                <p className="text-[10px] text-gray-700 font-medium leading-relaxed">Select an interaction from the live feed to decode the AI reasoning and view full conversation history</p>
                            </Card>
                        )}

                        {/* Status Matrix Mini-Card */}
                        <Card className="bg-indigo-600/10 border border-white/10 !p-6 !rounded-[2rem] shadow-xl">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.3em] mb-2">Operational Integrity</div>
                                    <div className="text-2xl font-black text-white tracking-tight">FULLY OPTIMIZED</div>
                                </div>
                                <div className="p-3 bg-white/5 rounded-2xl">
                                    <Activity className="w-6 h-6 text-indigo-500" />
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
};
