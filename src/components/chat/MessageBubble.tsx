import React from 'react';
import { motion } from 'framer-motion';
import { Bot, User, Copy, ThumbsUp } from 'lucide-react';
import type { ChatMessage } from '../../types';

interface MessageBubbleProps {
    message: ChatMessage;
}

export const TypingIndicator: React.FC = () => (
    <div className="flex items-start gap-4 mb-6">
        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
            <Bot className="w-5 h-5 text-primary" />
        </div>
        <div className="bg-white border border-secondary-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1">
            <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0 }}
                className="w-2 h-2 bg-primary-300 rounded-full"
            />
            <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
                className="w-2 h-2 bg-primary-400 rounded-full"
            />
            <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}
                className="w-2 h-2 bg-primary-500 rounded-full"
            />
        </div>
    </div>
);

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isAi = message.sender === 'ai';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-start gap-4 mb-6 ${isAi ? '' : 'flex-row-reverse'}`}
        >
            {/* Avatar */}
            <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm
        ${isAi ? 'bg-primary-50 text-primary' : 'bg-secondary-800 text-white'}`}
            >
                {isAi ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>

            {/* Content */}
            <div
                className={`max-w-[80%] rounded-2xl px-5 py-3.5 shadow-sm text-sm leading-relaxed
        ${isAi
                        ? 'bg-white border border-secondary-100 text-secondary-800 rounded-tl-sm'
                        : 'bg-primary text-white rounded-tr-sm'
                    }`}
            >
                <div className="whitespace-pre-wrap">{message.content}</div>

                {/* Timestamp & Metadata */}
                <div className={`flex items-center gap-2 mt-2 text-[10px] opacity-70 ${isAi ? 'justify-start' : 'justify-end'}`}>
                    <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {message.category && (
                        <span className="px-1.5 py-0.5 bg-black/5 rounded uppercase tracking-wider font-bold text-[9px]">
                            {message.category}
                        </span>
                    )}
                </div>
            </div>

            {/* Actions (AI only) */}
            {isAi && (
                <div className="flex flex-col gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1 text-secondary-400 hover:text-secondary-600 hover:bg-secondary-50 rounded">
                        <Copy className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-secondary-400 hover:text-secondary-600 hover:bg-secondary-50 rounded">
                        <ThumbsUp className="w-4 h-4" />
                    </button>
                </div>
            )}
        </motion.div>
    );
};
