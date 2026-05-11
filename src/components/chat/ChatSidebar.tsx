import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Plus, Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import type { Chat } from '../../types';

interface ChatSidebarProps {
    chats: Chat[];
    activeChatId: string | null;
    onSelectChat: (chat: Chat) => void;
    onNewChat: () => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
    chats,
    activeChatId,
    onSelectChat,
    onNewChat,
}) => {
    return (
        <div className="h-full flex flex-col bg-white border-r border-secondary-200 w-80">
            {/* Header */}
            <div className="p-4 border-b border-secondary-100">
                <Button
                    onClick={onNewChat}
                    className="w-full justify-start gap-3 bg-primary-50 text-primary hover:bg-primary-100 border-primary-100 hover:border-primary-200"
                    variant="ghost"
                    size="lg"
                >
                    <Plus className="w-5 h-5" />
                    <span className="font-semibold">New Conversation</span>
                </Button>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
                <div className="px-3 py-2 text-xs font-semibold text-secondary-500 uppercase tracking-wider">
                    Recent Chats
                </div>

                {chats.map((chat) => (
                    <motion.button
                        key={chat.id}
                        onClick={() => onSelectChat(chat)}
                        whileHover={{ x: 4 }}
                        className={`
              w-full text-left p-3 rounded-lg flex items-start gap-3 transition-colors group relative
              ${activeChatId === chat.id
                                ? 'bg-secondary-50 text-secondary-900 shadow-sm border border-secondary-100'
                                : 'text-secondary-600 hover:bg-white hover:shadow-sm hover:border border-transparent'
                            }
            `}
                    >
                        <MessageSquare className={`w-5 h-5 mt-0.5 flex-shrink-0 ${activeChatId === chat.id ? 'text-primary' : 'text-secondary-400'}`} />

                        <div className="flex-1 min-w-0">
                            <h3 className={`text-sm font-medium truncate ${activeChatId === chat.id ? 'text-secondary-900' : 'text-secondary-700'}`}>
                                {chat.title}
                            </h3>
                            <p className="text-xs text-secondary-400 mt-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(chat.lastMessageAt).toLocaleDateString()}
                            </p>
                        </div>
                    </motion.button>
                ))}
            </div>

            {/* Footer / User Info */}
            <div className="p-4 border-t border-secondary-100 bg-secondary-50/50">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <p className="text-xs text-secondary-500 font-medium">System Operational</p>
                </div>
            </div>
        </div>
    );
};
