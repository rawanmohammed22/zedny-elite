import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, TrendingUp, Shield, ChevronRight, Star, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';

export const CustomerHome: React.FC = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const features = [
        { icon: MessageSquare, title: 'AI Assistant', desc: 'Get instant answers and support from our intelligent AI', action: () => navigate('/customer/chat'), gradient: 'from-indigo-500 to-purple-600', glow: 'shadow-indigo-500/20' },
        { icon: TrendingUp, title: 'Track Progress', desc: 'Monitor your requests and see real-time updates', action: () => { }, gradient: 'from-blue-500 to-cyan-500', glow: 'shadow-blue-500/20' },
        { icon: Shield, title: 'Secure & Private', desc: 'Your data is encrypted and protected enterprise-grade security', action: () => { }, gradient: 'from-emerald-500 to-teal-500', glow: 'shadow-emerald-500/20' },
    ];
    return (
        <div className="min-h-screen relative overflow-hidden bg-[#020617] text-white font-sans selection:bg-indigo-500/30">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[0%] left-[20%] w-[800px] h-[800px] bg-indigo-900/10 rounded-full blur-[140px] animate-pulse-slow" />
                <div className="absolute bottom-[0%] right-[0%] w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[120px]" />
            </div>
            <header className="sticky top-0 z-50 border-b border-white/5 bg-[#020617]/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-30 group-hover:opacity-100 transition duration-500" />
                            <div className="relative w-10 h-10 bg-[#0F172A] rounded-xl border border-white/10 flex items-center justify-center">
                                <Sparkles className="w-5 h-5 text-indigo-400" />
                            </div>
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">ZEDNY.AI</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <span className="text-sm text-gray-400 hidden md:block">Welcome back, <span className="text-white font-medium">{user?.name}</span></span>
                        <Button variant="ghost" size="sm" onClick={logout} className="text-gray-400 hover:text-white hover:bg-white/10">Log Out</Button>
                    </div>
                </div>
            </header>
            <section className="relative pt-32 pb-20 px-6">
                <div className="max-w-7xl mx-auto relative z-10">
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-8">
                            <Star className="w-4 h-4 text-amber-400 fill-current" />
                            <span className="text-sm font-medium text-gray-300">Premium Support Experience</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight tracking-tight">Smart Support, <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 animate-gradient-x">Powered by AI</span></h1>
                        <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">Experience the future of customer service. Instant answers, intelligent analysis, and seamless problem resolution around the clock.</p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/customer/chat')} className="h-14 px-8 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-lg hover:shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center gap-2">
                                <MessageSquare className="w-5 h-5" />Start New Conversation
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="h-14 px-8 rounded-full bg-white/5 border border-white/10 text-white font-semibold text-lg hover:bg-white/10 transition-all backdrop-blur-sm">View History</motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>
            <section className="py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, idx) => (
                            <motion.div key={idx} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + (idx * 0.1) }} onClick={feature.action} className="group cursor-pointer relative">
                                <div className={`absolute -inset-0.5 bg-gradient-to-br ${feature.gradient} rounded-[2rem] blur opacity-0 group-hover:opacity-30 transition duration-500`} />
                                <div className="relative h-full bg-[#0F172A]/80 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] hover:border-white/20 transition-all overflow-hidden">
                                    <div className={`absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br ${feature.gradient} opacity-10 blur-3xl rounded-full group-hover:scale-150 transition-transform duration-700`} />
                                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg ${feature.glow}`}>
                                        <feature.icon className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-colors">{feature.title}</h3>
                                    <p className="text-gray-400 leading-relaxed mb-6">{feature.desc}</p>
                                    <div className="flex items-center text-sm font-medium text-white/50 group-hover:text-white transition-colors">Learn more <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" /></div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};
