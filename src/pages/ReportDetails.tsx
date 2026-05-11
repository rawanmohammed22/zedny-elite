import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft,
    Calendar,
    Clock,
    User as UserIcon,
    Mail,
    Tag,
    AlertCircle,
    MessageSquare,
    ChevronRight,
    Download,
    Share2,
    Shield,
    History,
    CheckCircle2,
    Sparkles,
    Phone,
    Briefcase
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '../contexts/AuthContext';
import jsPDF from 'jspdf';
import { ENDPOINTS } from '../config';

interface ReportDetails {
    id: string;
    category: string;
    service: string;
    urgency: string;
    summary: string;
    history: string[];
    timestamp: string;
    assigned_to: string;
    user_email?: string;
    metadata?: {
        customer_name?: string;
        user_phone?: string;
        company_name?: string;
        ai_summary?: string;
    };
}

export const ReportDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [report, setReport] = useState<ReportDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updating, setUpdating] = useState(false);
    const [currentStatus, setCurrentStatus] = useState<string>('pending');

    useEffect(() => {
        const fetchReport = async () => {
            if (!user || !id) return;

            try {
                const role = user.role;
                const department = user.department || '';
                const response = await fetch(`${ENDPOINTS.REPORTS}/${id}?role=${role}&department=${department}`);

                if (!response.ok) {
                    const errorData = await response.json();
                    if (response.status === 403) throw new Error('You do not have permission to view this report.');
                    throw new Error(errorData.detail || 'Failed to fetch report details.');
                }

                const data = await response.json();
                setReport(data);
                setCurrentStatus(data.status || 'pending');
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, [id, user]);

    const updateStatus = async (newStatus: string) => {
        if (!id) return;
        setUpdating(true);
        try {
            const res = await fetch(`${ENDPOINTS.REPORTS}/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                setCurrentStatus(newStatus);
            }
        } catch (e) {
            console.error('Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    const handleDownload = () => {
        window.print();
    };

    if (loading) return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        </div>
    );

    if (error || !report) return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6">
            <div className="text-center">
                <Shield className="w-16 h-16 text-red-500/20 mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-white mb-2">Access Restricted</h2>
                <p className="text-gray-400 mb-8">{error || 'Record not found.'}</p>
                <button onClick={() => navigate(-1)} className="px-8 py-3 bg-indigo-600 rounded-xl font-bold">Return</button>
            </div>
        </div>
    );

    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    const formatTime = (dateStr: string) => new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // AI Summary often comes as text with paragraphs or markdown.
    const aiNarrative = report.metadata?.ai_summary || report.summary;

    return (
        <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
            {/* Background Aesthetics */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[10%] right-[5%] w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[10%] left-[-10%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[120px]" />
            </div>

            <main className="relative z-10 max-w-7xl mx-auto px-6 py-12">
                {/* Top Nav */}
                <div className="flex items-center justify-between mb-12 no-print">
                    <button onClick={() => navigate(-1)} className="group flex items-center gap-3 text-gray-400 hover:text-white transition-colors">
                        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-indigo-500/50 transition-all">
                            <ArrowLeft className="w-5 h-5" />
                        </div>
                        <span className="font-bold uppercase tracking-widest text-[10px]">Back to Workspace</span>
                    </button>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20"
                        >
                            <Download className="w-4 h-4" />
                            Download Report
                        </button>

                        <div className="px-4 py-2 bg-white/5 rounded-full border border-white/10 flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${currentStatus === 'solved' ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`} />
                            <span className="text-[10px] font-black uppercase tracking-widest">{currentStatus}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                    {/* LEFT CONTENT (8 cols) */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* 1. HERO HEADER */}
                        <div className="relative p-10 bg-gradient-to-br from-[#0F172A] to-[#020617] border border-white/10 rounded-[3rem] overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10">
                                {report.category.includes('Sales') ? <Briefcase className="w-32 h-32" /> : <Shield className="w-32 h-32" />}
                            </div>

                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border ${report.urgency.toLowerCase() === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                        }`}>
                                        {report.urgency} Priority
                                    </span>
                                    <span className="text-[10px] text-gray-600 font-mono">#{report.id.slice(-8).toUpperCase()}</span>
                                </div>

                                <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter leading-none">
                                    {report.category} <span className="text-indigo-500">Escalation</span>
                                </h1>
                                <p className="text-gray-400 text-lg font-medium">Topic: {report.service}</p>
                            </div>
                        </div>

                        {/* 2. AI EXECUTIVE NARRATIVE (Modernized with Bold Points) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/5 border border-white/10 rounded-[3rem] p-10 backdrop-blur-3xl"
                        >
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                                    <Sparkles className="w-5 h-5 text-white" />
                                </div>
                                <h2 className="text-xl font-black uppercase tracking-tight">AI Executive Analysis</h2>
                            </div>

                            <div className="space-y-6 text-right leading-relaxed text-lg" dir="rtl">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {aiNarrative}
                                </ReactMarkdown>
                            </div>

                            <div className="mt-12 p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl">
                                <div className="flex items-center gap-3 mb-3 text-indigo-400">
                                    <AlertCircle className="w-4 h-4" />
                                    <span className="text-xs font-black uppercase tracking-widest">Immediate Analyst Recommendation</span>
                                </div>
                                <p className="text-sm text-indigo-200/80 italic font-medium">
                                    "Review the full diagnostic history below before initiating direct contact. Customer displays high-intent for {report.category.includes('Sales') ? 'partnership' : 'resolution'}."
                                </p>
                            </div>
                        </motion.div>

                        {/* 3. DIAGNOSTIC TIMELINE */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 px-4">
                                <History className="w-5 h-5 text-gray-500" />
                                <h2 className="text-sm font-black text-gray-500 uppercase tracking-[0.2em]">Diagnostic History</h2>
                            </div>

                            <div className="space-y-4">
                                {report.history.map((line, idx) => {
                                    const isAI = line.startsWith('AI:');
                                    const msg = line.replace(/^(AI:|User:)\s*/, '');
                                    return (
                                        <div key={idx} className={`group p-8 rounded-[2rem] border transition-all ${isAI ? 'bg-indigo-500/5 border-indigo-500/10' : 'bg-white/5 border-white/10'
                                            }`}>
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${isAI ? 'bg-indigo-500 text-white' : 'bg-white/20 text-white'
                                                        }`}>
                                                        {isAI ? 'AI' : 'US'}
                                                    </div>
                                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                                                        {isAI ? 'Zedny Intelligence' : 'Customer Activity'}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-gray-300 font-medium leading-relaxed">{msg}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDEBAR (4 cols) */}
                    <div className="lg:col-span-4 space-y-8">

                        {/* 1. CUSTOMER IDENTITY CARD */}
                        <div className="bg-[#0F172A] border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/5 rounded-full blur-3xl" />

                            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-8">Customer Profile</h3>

                            <div className="flex flex-col items-center mb-8">
                                <div className="w-24 h-24 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mb-4 shadow-2xl shadow-indigo-600/20">
                                    <UserIcon className="w-10 h-10 text-white" />
                                </div>
                                <h4 className="text-xl font-black text-white">{report.metadata?.customer_name || report.user_email?.split('@')[0] || 'Unidentified'}</h4>
                                <p className="text-indigo-400 text-xs font-bold uppercase tracking-widest mt-1">{report.metadata?.company_name || 'Enterprise Client'}</p>
                            </div>

                            <div className="space-y-4 pt-8 border-t border-white/5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-gray-500">
                                        <Mail className="w-4 h-4" />
                                        <span className="text-[10px] font-black uppercase">Email</span>
                                    </div>
                                    <span className="text-xs font-bold text-white">{report.user_email || 'N/A'}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-gray-500">
                                        <Phone className="w-4 h-4" />
                                        <span className="text-[10px] font-black uppercase">Phone</span>
                                    </div>
                                    <span className="text-xs font-bold text-indigo-400">{report.metadata?.user_phone || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        {/* 2. CASE TRACKING */}
                        <div className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-8">
                            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-8">Internal Data</h3>
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-gray-400">
                                        <Calendar className="w-4 h-4" />
                                        <span className="text-[10px] font-black uppercase">Opened</span>
                                    </div>
                                    <span className="text-xs font-bold">{formatDate(report.timestamp)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-gray-400">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-[10px] font-black uppercase">Timestamp</span>
                                    </div>
                                    <span className="text-xs font-bold">{formatTime(report.timestamp)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-gray-400">
                                        <Shield className="w-4 h-4" />
                                        <span className="text-[10px] font-black uppercase">Routed To</span>
                                    </div>
                                    <span className="text-[10px] font-black text-green-400 bg-green-500/10 px-3 py-1 rounded-full uppercase">{report.assigned_to.split('@')[0]}</span>
                                </div>
                            </div>

                            <div className="mt-10 space-y-3 no-print">
                                {currentStatus !== 'solved' ? (
                                    <>
                                        <button
                                            onClick={() => updateStatus('solved')}
                                            className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-sm hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                            MARK AS SOLVED
                                        </button>
                                        <button className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-black text-sm hover:bg-white/10 transition-all">
                                            TRANSFER DEPT
                                        </button>
                                    </>
                                ) : (
                                    <div className="w-full py-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-2xl font-black text-center text-sm">
                                        TICKET RESOLVED
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
};
