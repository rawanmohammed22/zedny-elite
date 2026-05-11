import React, { useState } from 'react';
import { Shield, Zap, Settings2, Sliders } from 'lucide-react';
import { Card } from '../ui/Card';

export const EscalationControlPanel: React.FC = () => {
    const [retryAttempts, setRetryAttempts] = useState(3);
    const [confidenceThreshold, setConfidenceThreshold] = useState(0.75);

    return (
        <Card className="bg-[#0F172A]/90 backdrop-blur-xl border border-white/10 !rounded-[2rem] overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 rounded-xl">
                            <Settings2 className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">AI Operations Console</h3>
                            <p className="text-xs text-gray-400">Manage real-time decision thresholds</p>
                        </div>
                    </div>
                    <div className="px-2 py-1 bg-green-500/10 border border-green-500/20 rounded-md">
                        <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest">Live</span>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Max Retries */}
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <label className="text-gray-300 font-medium flex items-center gap-2">
                                <Zap className="w-4 h-4 text-amber-400" />
                                Max AI Retry Attempts
                            </label>
                            <span className="text-indigo-400 font-mono font-bold">{retryAttempts}</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="5"
                            value={retryAttempts}
                            onChange={(e) => setRetryAttempts(parseInt(e.target.value))}
                            className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                        <p className="text-[10px] text-gray-500">Number of attempts before auto-escalating to human.</p>
                    </div>

                    {/* Confidence Threshold */}
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <label className="text-white font-black uppercase tracking-widest text-[10px] flex items-center gap-2">
                                <Shield className="w-4 h-4 text-blue-400" />
                                Confidence Threshold
                            </label>
                            <span className="text-indigo-400 font-mono font-black">{(confidenceThreshold * 100).toFixed(0)}%</span>
                        </div>
                        <input
                            type="range"
                            min="0.5"
                            max="0.95"
                            step="0.05"
                            value={confidenceThreshold}
                            onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                        <p className="text-[10px] text-gray-400 font-bold">Minimum AI confidence score required to provide auto-answers.</p>
                    </div>
                </div>

                <div className="pt-4 border-t border-white/5 grid grid-cols-2 gap-3">
                    <button className="flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-gray-300 transition-all">
                        <Sliders className="w-3.5 h-3.5" />
                        Reset Defaults
                    </button>
                    <button className="flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all">
                        Apply Config
                    </button>
                </div>
            </div>
        </Card>
    );
};
