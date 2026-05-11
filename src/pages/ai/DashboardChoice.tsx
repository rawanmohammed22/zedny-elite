import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, Shield } from 'lucide-react';

export const DashboardChoice: React.FC = () => {
    const navigate = useNavigate();
    const handleRoleSelect = (role: string) => {
        if (role === 'customer') navigate('/customer');
        if (role === 'employee') navigate('/employee');
        if (role === 'admin') navigate('/admin');
    };
    const cards = [
        { role: 'customer', title: 'Customer Dashboard', desc: 'View your reports history and track AI conversations.', icon: Users, color: 'bg-blue-500' },
        { role: 'employee', title: 'Employee Dashboard', desc: 'Manage department tasks, reports, and analytics.', icon: LayoutDashboard, color: 'bg-purple-500' },
        { role: 'admin', title: 'Admin / CEO View', desc: 'Global overview of performance and company metrics.', icon: Shield, color: 'bg-indigo-500' },
    ];
    return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 -z-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[140px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[140px]" />
            </div>
            <div className="max-w-4xl w-full relative z-10">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-6">Select your Workspace</h1>
                    <p className="text-gray-400 text-lg">Where would you like to view your data?</p>
                </motion.div>
                <div className="grid md:grid-cols-3 gap-6">
                    {cards.map((card, idx) => (
                        <motion.button key={card.role} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 + 0.3 }} onClick={() => handleRoleSelect(card.role)} className="glass-card hover:bg-white/5 p-8 rounded-2xl text-left transition-all hover:-translate-y-2 hover:shadow-glow group border border-white/10">
                            <div className={`w-14 h-14 ${card.color} rounded-xl flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform`}>
                                <card.icon className="w-7 h-7 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">{card.title}</h3>
                            <p className="text-sm text-gray-400 leading-relaxed">{card.desc}</p>
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    );
};
