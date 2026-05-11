import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles, ArrowRight } from 'lucide-react';

export const AIAssistantEntry: React.FC = () => {
    const navigate = useNavigate();
    const [showContent, setShowContent] = useState(false);
    useEffect(() => { setTimeout(() => setShowContent(true), 100); }, []);
    const handleStartChat = () => { navigate('/ai-chat'); };

    return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-900/20 rounded-full blur-[140px] animate-pulse-slow" />
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[120px]" />
            </div>
            <AnimatePresence>
                {showContent && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.6, ease: "easeOut" }} className="glass-card w-full max-w-2xl p-8 md:p-12 rounded-3xl relative z-10 text-center border border-white/10">
                        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-glow mb-8">
                            <Brain className="w-10 h-10 text-white" />
                        </motion.div>
                        <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="text-3xl md:text-4xl font-bold text-white mb-4">How can I assist you today?</motion.h1>
                        <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="text-lg text-gray-400 mb-10 max-w-lg mx-auto leading-relaxed">I'm your intelligent assistant. Ask me anything about learning paths, services, content strategy, or technical support.</motion.p>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="flex flex-wrap justify-center gap-3 mb-10">
                            {['Tech Support', 'Media & Content', 'Commercial', 'General Info'].map((tag, idx) => (
                                <span key={idx} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-400 font-medium">{tag}</span>
                            ))}
                        </motion.div>
                        <motion.button initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }} onClick={handleStartChat} className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-dark-bg text-lg font-bold rounded-full hover:bg-gray-100 transition-all shadow-glow hover:shadow-lg hover:shadow-white/20 w-full sm:w-auto min-w-[240px]">
                            <Sparkles className="w-5 h-5 text-primary-600" />Start Chat<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </motion.button>
                        <p className="mt-8 text-xs text-gray-500">AI can make mistakes. Please verify important information.</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
