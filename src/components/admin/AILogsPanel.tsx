import React from 'react';
import { Terminal, Brain, Search, Code2 } from 'lucide-react';

interface AIReportLogs {
    user_question: string;
    detected_intent: string;
    confidence: number;
    search_query: string;
    reason_for_escalation?: string;
}

interface Props {
    logs: AIReportLogs;
}

export const AILogsPanel: React.FC<Props> = ({ logs }) => {
    return (
        <div className="bg-[#020617] border border-white/5 rounded-2xl p-4 font-mono text-[11px] overflow-hidden">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                <div className="flex items-center gap-2 text-indigo-400">
                    <Terminal className="w-3.5 h-3.5" />
                    <span className="font-bold tracking-widest uppercase text-[10px]">AI Reasoning Trace</span>
                </div>
                <div className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[9px] border border-indigo-500/20">
                    STATUS: EXPLAINABLE
                </div>
            </div>

            <div className="space-y-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-gray-500">
                        <Brain className="w-3 h-3" />
                        <span>DETECTED_INTENT</span>
                    </div>
                    <div className="text-white bg-white/5 p-2 rounded border border-white/5 flex justify-between items-center">
                        <span className="text-purple-400">"{logs.detected_intent}"</span>
                        <span className={`text-[9px] font-bold ${logs.confidence > 0.8 ? 'text-green-400' : 'text-amber-400'}`}>
                            CONF: {(logs.confidence * 100).toFixed(1)}%
                        </span>
                    </div>
                </div>

                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-indigo-300 font-bold">
                        <Search className="w-3 h-3" />
                        <span>VECTOR_SEARCH_QUERY</span>
                    </div>
                    <div className="text-gray-100 italic p-1 bg-white/[0.03] rounded">
                        "{logs.search_query}"
                    </div>
                </div>

                {logs.reason_for_escalation && (
                    <div className="mt-4 p-2 bg-red-500/5 border border-red-500/10 rounded">
                        <div className="text-red-400/80 text-[9px] uppercase font-bold mb-1">Escalation Trigger</div>
                        <div className="text-white text-[10px]">{logs.reason_for_escalation}</div>
                    </div>
                )}
            </div>

            <div className="mt-4 pt-2 border-t border-white/5 flex justify-end">
                <button className="text-[9px] text-gray-500 hover:text-white transition-colors flex items-center gap-1">
                    <Code2 className="w-3 h-3" />
                    VIEW RAW JSON
                </button>
            </div>
        </div>
    );
};
