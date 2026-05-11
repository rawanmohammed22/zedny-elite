import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    Sparkles,
    Brain,
    PlayCircle
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const Landing: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen text-white overflow-hidden relative selection:bg-indigo-500 selection:text-white">

            {/* Dynamic Background */}
            <div className="fixed inset-0 min-h-screen -z-10 bg-[#020617]">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[140px] animate-pulse-slow" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[140px]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-900/10 rounded-full blur-[160px] animate-pulse-slow" style={{ animationDelay: '1s' }} />
            </div>

            {/* Navbar */}
            <nav className="fixed w-full z-50 border-b border-white/5 bg-dark-bg/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        {/* Logo */}
                        <div className="flex items-center gap-3 cursor-pointer">
                            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-purple-600 rounded-lg flex items-center justify-center shadow-glow">
                                <span className="text-white font-bold text-lg">Z</span>
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white">ZEDNY.AI</span>
                        </div>

                        {/* Links */}
                        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Product</a>
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Solutions</a>
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Enterprise</a>
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Pricing</a>
                        </div>

                        {/* Login */}
                        <Button
                            onClick={() => navigate('/login')}
                            variant="ghost"
                            className="text-gray-300 hover:text-white hover:bg-white/10"
                        >
                            Sign In
                        </Button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 max-w-7xl mx-auto flex flex-col items-center text-center">

                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-8 hover:bg-white/10 transition-colors cursor-default"
                >
                    <Sparkles className="w-4 h-4 text-accent-cyan" />
                    <span className="text-sm font-medium text-gray-200">The Next Gen AI Learning Platform</span>
                </motion.div>

                {/* Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-tight"
                >
                    Future of Work <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 via-purple-400 to-accent-cyan animate-pulse-slow">
                        Powered by AI
                    </span>
                </motion.h1>

                {/* Subhead */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl leading-relaxed"
                >
                    Unified platform for learning, performance, and employee engagement.
                    Experience the power of generative AI in your daily workflow.
                </motion.p>

                {/* CTAs - Needs to be side-by-side: Book Demo | Ask AI */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center gap-5 w-full justify-center"
                >
                    {/* Primary Action 1: Book Demo */}
                    <Button
                        size="lg"
                        className="w-full sm:w-auto min-w-[180px] h-14 text-base bg-white text-dark-bg hover:bg-gray-100 font-semibold rounded-full shadow-lg shadow-white/5 transition-all flex items-center justify-center gap-2"
                    >
                        <PlayCircle className="w-5 h-5 text-primary-600" />
                        Book a Demo
                    </Button>

                    {/* Primary Action 2: Ask AI Assistant */}
                    <button
                        onClick={() => navigate('/ai-assistant')}
                        className="group w-full sm:w-auto min-w-[200px] h-14 flex items-center justify-center gap-3 px-8 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 backdrop-blur-md text-white font-medium transition-all hover:scale-105 active:scale-95 hover:shadow-glow hover:border-primary-500/50"
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-600 to-purple-600 flex items-center justify-center group-hover:rotate-12 transition-transform">
                            <Brain className="w-4 h-4 text-white" />
                        </div>
                        <span>Ask AI Assistant</span>
                        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity -ml-2 group-hover:ml-0" />
                    </button>
                </motion.div>

                {/* Hero Visual abstract */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="mt-20 w-full max-w-5xl relative"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-transparent z-10" />
                    <div className="glass-card rounded-2xl p-2 border border-white/10">
                        <div className="bg-dark-bg/80 rounded-xl overflow-hidden aspect-video relative flex items-center justify-center border border-white/5">
                            <div className="text-center">
                                <div className="w-20 h-20 mx-auto bg-primary-600/20 rounded-full flex items-center justify-center mb-4 animate-float">
                                    <Brain className="w-10 h-10 text-primary-400" />
                                </div>
                                <p className="text-gray-400 text-sm">AI Neural Engine Active</p>
                            </div>

                            {/* Fake UI Elements */}
                            <div className="absolute top-4 left-4 w-32 h-8 bg-white/5 rounded-lg" />
                            <div className="absolute top-4 right-4 flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                                <div className="w-3 h-3 rounded-full bg-green-500/50" />
                            </div>
                        </div>
                    </div>
                </motion.div>

            </section>

            {/* Brands/Trust Section (Optional for vibe) */}
            <section className="py-10 border-t border-white/5">
                <p className="text-center text-sm text-gray-500 mb-8 font-medium tracking-widest uppercase">Trusted by forward-thinking companies</p>
                <div className="flex flex-wrap justify-center gap-12 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
                    {/* Placeholders for logos */}
                    {['Microsoft', 'Google', 'Amazon', 'Spotify', 'Slack'].map(brand => (
                        <span key={brand} className="text-xl font-bold text-white">{brand}</span>
                    ))}
                </div>
            </section>
        </div>
    );
};
