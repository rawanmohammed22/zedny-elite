import React, { useState } from 'react';
import { Send, FileUp, Mic, Image as ImageIcon } from 'lucide-react';
import { Button } from '../ui/Button';

interface InteractionBarProps {
    onSendMessage: (message: string) => void;
    isLoading?: boolean;
}

export const InteractionBar: React.FC<InteractionBarProps> = ({
    onSendMessage,
    isLoading = false,
}) => {
    const [message, setMessage] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim() && !isLoading) {
            onSendMessage(message);
            setMessage('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e as any);
        }
    };

    return (
        <div className="bg-white border-t border-secondary-100 p-4">
            <div className="max-w-4xl mx-auto">
                <form
                    onSubmit={handleSubmit}
                    className="relative flex items-center gap-2 bg-secondary-50 rounded-xl p-2 border border-secondary-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all"
                >
                    {/* Attachments */}
                    <div className="flex items-center gap-1 pl-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg p-2 h-auto"
                            disabled={isLoading}
                        >
                            <FileUp className="w-5 h-5" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg p-2 h-auto hidden sm:flex"
                            disabled={isLoading}
                        >
                            <ImageIcon className="w-5 h-5" />
                        </Button>
                    </div>

                    {/* Input */}
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your message here..."
                        disabled={isLoading}
                        className="flex-1 bg-transparent border-none focus:ring-0 text-secondary-900 placeholder-secondary-400 resize-none max-h-32 py-3 text-sm scrollbar-hide"
                        rows={1}
                        style={{ minHeight: '44px' }}
                    />

                    {/* Actions */}
                    <div className="flex items-center gap-1 pr-1">
                        {!message.trim() ? (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg p-2 h-auto"
                            >
                                <Mic className="w-5 h-5" />
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                variant="primary"
                                disabled={isLoading}
                                className="rounded-lg p-2 w-10 h-10 flex items-center justify-center bg-primary hover:bg-primary-600 text-white shadow-sm"
                            >
                                <Send className="w-5 h-5 ml-0.5" />
                            </Button>
                        )}
                    </div>
                </form>

                <p className="text-center text-[10px] text-secondary-400 mt-2">
                    AI can make mistakes. Please verify important information.
                </p>
            </div>
        </div>
    );
};
