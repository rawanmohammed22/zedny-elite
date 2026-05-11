import React from 'react';
import { motion } from 'framer-motion';
import { User, Bot, Clock } from 'lucide-react';

interface Props {
    history: string[] | any[]; // Backend might send raw strings or objects
}

export const ChatTranscript: React.FC<Props> = ({ history }) => {
    if (!history || history.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-600">
                <Clock className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">No conversation history available</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-h-[500px] overflow-y-auto px-4 py-2 custom-scrollbar">
            {history.map((msg, idx) => {
                const isString = typeof msg === 'string';
                let content = isString ? msg : (msg as any).content;

                // Detection that handles RTL mirroring (e.g. "USER:" at end or start)
                let role = isString ?
                    ((content.includes('USER:') || content.includes(':USER')) ? 'user' : 'assistant') :
                    (msg as any).role;

                if (isString) {
                    content = content.replace(/^(USER:|AI:)\s*/, '').replace(/\s*(:USER|:AI)$/, '');
                }

                const isUser = role === 'user';

                return (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                    >
                        <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 border-2 shadow-xl
                            ${isUser ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-700 border-slate-500 text-white'}`}>
                            {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                        </div>

                        <div className={`flex flex-col gap-1.5 max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
                            <div className={`px-5 py-4 rounded-3xl text-[14px] font-bold leading-relaxed shadow-2xl
                                ${isUser ? 'bg-indigo-700 text-white rounded-tr-none border border-indigo-500/50' : 'bg-slate-800 text-white rounded-tl-none border border-slate-600'}`}>
                                {content}
                            </div>
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest px-2">
                                {isUser ? 'USER MESSAGE' : 'AI RESPONSE'}
                            </span>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
};
