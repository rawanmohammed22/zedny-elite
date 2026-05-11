import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Send,
    Menu,
    ArrowLeft,
    Search,
    Paperclip,
    Mic,
    Smile,
    CheckCheck,
    Bot,
    User,
    MessageSquare,
    CheckCircle,
    X,
    Building2,
    GraduationCap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useReports } from '../contexts/ReportContext';
import { mockChats, mockChatMessages } from '../data/mockData';
import type { Chat, ChatMessage, DepartmentType } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { StarRating } from '../components/chat/StarRating';
import { ENDPOINTS } from '../config';

interface EscalationData {
    name: string;
    email: string;
    phone: string;
    userType: 'student' | 'company' | null;
    institution?: string;
    grade?: string;
    fieldOfStudy?: string;
    companyName?: string;
    jobTitle?: string;
    description: string;
}

export const CustomerChat: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { addReport } = useReports();

    const [chats] = useState<Chat[]>(mockChats);
    const [activeChat, setActiveChat] = useState<Chat | null>(mockChats[0] || null);

    // Filter messages for active chat
    const initialMessages = mockChatMessages.filter(m => m.chatId === (activeChat?.id || ''));
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [incidentState, setIncidentState] = useState<any>(null);

    const getTechProfile = () => {
        const ua = navigator.userAgent;
        let os = "Unknown OS";
        if (ua.indexOf("Win") !== -1) os = "Windows";
        if (ua.indexOf("Mac") !== -1) os = "macOS";
        if (ua.indexOf("X11") !== -1) os = "UNIX";
        if (ua.indexOf("Linux") !== -1) os = "Linux";
        if (ua.indexOf("Android") !== -1) os = "Android";
        if (ua.indexOf("iPhone") !== -1) os = "iOS";

        let browser = "Unknown Browser";
        if (ua.indexOf("Chrome") !== -1) browser = "Chrome";
        else if (ua.indexOf("Firefox") !== -1) browser = "Firefox";
        else if (ua.indexOf("Safari") !== -1) browser = "Safari";
        else if (ua.indexOf("Edge") !== -1) browser = "Edge";

        return {
            os,
            browser,
            device: navigator.platform,
            app_version: "v4.2.1-live",
            is_mobile: /iPhone|iPad|iPod|Android/i.test(ua)
        };
    };

    const [input, setInput] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [voiceLang, setVoiceLang] = useState<'ar-EG' | 'en-US'>('ar-EG');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Voice Input Handler using Web Speech API
    const handleVoiceInput = () => {
        console.log('🎤 Voice input triggered!');

        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            window.alert('متصفحك لا يدعم التعرف على الصوت. جرب Chrome أو Edge.');
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = voiceLang; // Dynamic language
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            console.log(`🎤 Listening started in ${voiceLang}...`);
            setIsListening(true);
        };

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            console.log('🎤 Transcript:', transcript);
            setInput(prev => prev + ' ' + transcript);
            setIsListening(false);
        };

        recognition.onerror = (event: any) => {
            console.error('🎤 Speech recognition error:', event.error);
            setIsListening(false);
            if (event.error === 'not-allowed') {
                window.alert('الرجاء السماح بصلاحية الميكروفون من إعدادات المتصفح.');
            }
        };

        recognition.onend = () => {
            console.log('🎤 Listening ended.');
            setIsListening(false);
        };

        try {
            recognition.start();
            console.log('🎤 Recognition started successfully');
        } catch (e) {
            console.error('🎤 Failed to start:', e);
        }
    };

    useEffect(() => {
        if (!user || user.role !== 'customer') {
            navigate('/login');
        }
    }, [user, navigate]);

    useEffect(() => {
        if (activeChat) {
            const chatMessages = mockChatMessages.filter(m => m.chatId === activeChat.id);
            setMessages(chatMessages);
        }
    }, [activeChat]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isAiTyping]);

    const detectCategory = (text: string): DepartmentType => {
        const lower = text.toLowerCase();
        if (lower.includes('video') || lower.includes('design')) return 'media';
        if (lower.includes('course') || lower.includes('write')) return 'content';
        if (lower.includes('price') || lower.includes('sell')) return 'commercial';
        return 'tech';
    }

    // Session Management
    const [sessionId, setSessionId] = useState<string>(() => {
        return localStorage.getItem('chat_session_id') || `sess-${Date.now()}`;
    });

    useEffect(() => {
        localStorage.setItem('chat_session_id', sessionId);
    }, [sessionId]);

    const handleSendMessage = async () => {
        if (!input.trim() || !activeChat) return;

        const newMessage: ChatMessage = {
            id: `msg-${Date.now()}`,
            chatId: activeChat.id,
            content: input,
            sender: 'user',
            timestamp: new Date(),
            type: 'text'
        };

        setMessages(prev => [...prev, newMessage]);
        setInput('');
        setIsAiTyping(true);

        const category = detectCategory(newMessage.content);

        try {
            console.log('📡 [Frontend] Sending Chat Request:', {
                message: newMessage.content,
                department: category.toLowerCase(),
                user_email: user?.email,
                incident_state: incidentState,
                session_id: sessionId
            });

            const response = await fetch(ENDPOINTS.CHAT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: newMessage.content,
                    department: category.toLowerCase(),
                    user_email: user?.email,
                    incident_state: incidentState,
                    technical_profile: getTechProfile(),
                    session_id: sessionId
                })
            });

            if (!response.ok) throw new Error('API Error');
            const data = await response.json();
            console.log('✅ [Frontend] Received Chat Response:', data);

            // Sync incident state
            if (data.incident_state) {
                setIncidentState(data.incident_state);
            }

            const fullText = data.answer || "No response received.";
            const aiMsgId = `msg-ai-${Date.now()}`;

            setIsAiTyping(false);

            const aiResponse: ChatMessage = {
                id: aiMsgId,
                chatId: activeChat.id,
                content: "",
                sender: 'ai',
                timestamp: new Date(),
                category: category,
                type: 'text'
            };
            setMessages(prev => [...prev, aiResponse]);

            let i = 0;
            const typingSpeed = 2;

            const interval = setInterval(() => {
                setMessages(prev => prev.map(msg =>
                    msg.id === aiMsgId
                        ? { ...msg, content: fullText.substring(0, i + 1) }
                        : msg
                ));
                i++;

                if (i >= fullText.length) {
                    clearInterval(interval);

                    if (data.action_required === 'force_form') {
                        setTimeout(() => {
                            const formMsg: ChatMessage = {
                                id: `msg-ai-form-${Date.now()}`,
                                chatId: activeChat.id,
                                content: "Based on our policy, this request requires expert handling. Please provide your details below so our team can contact you.",
                                sender: 'ai',
                                timestamp: new Date(),
                                type: 'escalation_form'
                            };
                            setMessages(prev => [...prev, formMsg]);
                        }, 500);
                    } else if (data.action_required === 'prompt_escalation' || data.should_escalate) {
                        setTimeout(() => {
                            const escalationMsg: ChatMessage = {
                                id: `msg-ai-esc-${Date.now()}`,
                                chatId: activeChat.id,
                                content: "Based on our conversation, I believe a human expert would be best suited to assist you further. Shall I connect you?",
                                sender: 'ai',
                                timestamp: new Date(),
                                type: 'escalation_prompt'
                            };
                            setMessages(prev => [...prev, escalationMsg]);
                        }, 500);
                    }
                }
            }, typingSpeed);

        } catch (error) {
            console.error(error);
            const errorMsg: ChatMessage = {
                id: `msg-ai-${Date.now()}`,
                chatId: activeChat.id,
                content: "Sorry, I am having trouble connecting to the server.",
                sender: 'ai',
                timestamp: new Date(),
                type: 'text'
            };
            setMessages(prev => [...prev, errorMsg]);
            setIsAiTyping(false);
        }
    };

    const handleEscalationResponse = (response: 'yes' | 'no') => {
        if (!activeChat) return;
        if (response === 'yes') {
            const formMsg: ChatMessage = {
                id: `msg-ai-${Date.now()}`,
                chatId: activeChat.id,
                content: "Please provide a few details so I can route your request to the right team.",
                sender: 'ai',
                timestamp: new Date(),
                type: 'escalation_form'
            };
            setMessages(prev => [...prev, formMsg]);
        } else {
            const continueMsg: ChatMessage = {
                id: `msg-ai-${Date.now()}`,
                chatId: activeChat.id,
                content: "Understood. Let's continue. How else can I assist you?",
                sender: 'ai',
                timestamp: new Date(),
                type: 'text'
            };
            setMessages(prev => [...prev, continueMsg]);
        }
    };

    const handleFormSubmit = (data: EscalationData) => {
        if (!activeChat) return;

        addReport({
            customerId: data.email,
            customerName: data.name,
            title: `Support Request: ${data.userType}`,
            description: data.description,
            department: 'tech',
            status: 'pending',
            priority: 'medium',
            userType: data.userType || undefined,
            userDetails: {
                institution: data.institution,
                grade: data.grade,
                fieldOfStudy: data.fieldOfStudy,
                companyName: data.companyName,
                jobTitle: data.jobTitle,
                phone: data.phone
            }
        });

        const successMsg: ChatMessage = {
            id: `msg-ai-${Date.now()}`,
            chatId: activeChat.id,
            content: "Thank you. Your request has been sent to our Internal Team. You will receive a response via email shortly.",
            sender: 'ai',
            timestamp: new Date(),
            type: 'success'
        };
        setMessages(prev => [...prev, successMsg]);

        setTimeout(() => {
            const ratingMsg: ChatMessage = {
                id: `msg-ai-rat-${Date.now()}`,
                chatId: activeChat.id,
                content: "feedback_trigger",
                sender: 'ai',
                timestamp: new Date(),
                type: 'rating'
            };
            setMessages(prev => [...prev, ratingMsg]);
        }, 1000);
    };

    const handleRate = async (stars: number) => {
        try {
            await fetch(ENDPOINTS.RATE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rating: stars,
                    message: "User rated customer support flow",
                    history: messages.map(m => m.content).slice(-5),
                    session_id: sessionId,
                    user_email: user?.email
                })
            });
        } catch (error) {
            console.error("Failed to save rating", error);
        }
    };

    const getLastMessage = (chatId: string) => {
        const msgs = messages.filter(m => m.chatId === chatId);
        return msgs.length > 0 ? msgs[msgs.length - 1].content : 'No messages yet';
    };

    return (
        <div className="flex h-screen bg-[#020617] text-white overflow-hidden font-sans relative">
            {/* Ambient Background */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-50">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[120px]" />
            </div>

            {/* Mobile Menu Overlay */}
            <div className="md:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="p-2 bg-[#0F172A]/80 backdrop-blur border border-white/10 rounded-lg text-white shadow-lg"
                >
                    <Menu className="w-5 h-5" />
                </button>
            </div>

            {/* Sidebar (Chat List) */}
            <div className={`fixed inset-y-0 left-0 w-80 bg-[#0F172A]/80 backdrop-blur-xl border-r border-white/10 flex flex-col z-40 transform transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Sidebar Header */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
                    <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Messages</h2>
                    <button onClick={() => navigate('/customer')} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                {/* Search */}
                <div className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search conversations..."
                            className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
                        />
                    </div>
                </div>

                {/* Chat List */}
                <div className="flex-1 overflow-y-auto px-3 space-y-1 scrollbar-thin scrollbar-thumb-white/10">
                    {chats.map(chat => (
                        <button
                            key={chat.id}
                            onClick={() => {
                                setActiveChat(chat);
                                if (window.innerWidth < 768) setIsSidebarOpen(false);
                            }}
                            className={`w-full p-3 rounded-xl flex items-start gap-3 transition-all ${activeChat?.id === chat.id
                                ? 'bg-gradient-to-r from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 shadow-lg'
                                : 'hover:bg-white/5 border border-transparent'
                                }`}
                        >
                            <div className="relative">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                                    {chat.title.charAt(0)}
                                </div>
                            </div>
                            <div className="flex-1 text-left min-w-0">
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className={`font-semibold truncate ${activeChat?.id === chat.id ? 'text-white' : 'text-gray-300'}`}>
                                        {chat.title}
                                    </h3>
                                    <span className="text-[10px] text-gray-500">{new Date(chat.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <p className={`text-xs truncate ${activeChat?.id === chat.id ? 'text-indigo-200' : 'text-gray-500'}`}>
                                    {getLastMessage(chat.id)}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col relative w-full h-full">
                {/* Chat Header */}
                <header className="h-20 flex items-center justify-between px-6 border-b border-white/5 bg-[#020617]/80 backdrop-blur-md z-30">
                    <div className="flex items-center gap-4 pl-10 md:pl-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-glow">
                            {activeChat?.title.charAt(0) || 'S'}
                        </div>
                        <div>
                            <h2 className="font-bold text-lg text-white">{activeChat?.title || 'Support Chat'}</h2>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-xs text-gray-400">Online</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scrollbar-thin scrollbar-thumb-white/10 bg-[#020617]/50">
                    {messages.map((msg) => (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={msg.id}
                            className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-2 ${msg.sender === 'ai' ? 'bg-[#0F172A] border border-white/10' : 'bg-indigo-600'}`}>
                                {msg.sender === 'ai' ? <Bot className="w-4 h-4 text-indigo-400" /> : <User className="w-4 h-4 text-white" />}
                            </div>

                            <div className="max-w-[85%] md:max-w-2xl w-full">
                                <div className={`rounded-2xl p-5 md:p-6 shadow-xl ${msg.sender === 'user'
                                    ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-tr-none'
                                    : 'bg-[#0F172A] border border-white/10 text-gray-200 rounded-tl-none'
                                    }`}>
                                    {(!msg.type || msg.type === 'text') && (
                                        <div className="text-sm md:text-base leading-relaxed">
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                components={{
                                                    p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                                                    ul: ({ node, ...props }) => <ul className="list-disc pl-4 space-y-1 mb-2" {...props} />,
                                                    ol: ({ node, ...props }) => <ol className="list-decimal pl-4 space-y-1 mb-2" {...props} />,
                                                    li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                                                    strong: ({ node, ...props }) => <span className="font-bold text-white" {...props} />,
                                                    h1: ({ node, ...props }) => <h1 className="text-lg font-bold mb-2" {...props} />,
                                                    h2: ({ node, ...props }) => <h2 className="text-base font-bold mb-2" {...props} />,
                                                    h3: ({ node, ...props }) => <h3 className="text-sm font-bold mb-2" {...props} />,
                                                }}
                                            >
                                                {msg.content}
                                            </ReactMarkdown>
                                        </div>
                                    )}

                                    {/* Escalation Prompt */}
                                    {msg.type === 'escalation_prompt' && (
                                        <div className="space-y-4">
                                            <p className="font-medium text-white">{msg.content}</p>
                                            <div className="flex gap-3 pt-2">
                                                <button onClick={() => handleEscalationResponse('yes')} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20">
                                                    <CheckCircle className="w-4 h-4" /> Yes, connect me
                                                </button>
                                                <button onClick={() => handleEscalationResponse('no')} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg text-sm font-medium transition-colors border border-white/10">
                                                    <X className="w-4 h-4" /> Continue with AI
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Escalation Form */}
                                    {msg.type === 'escalation_form' && (
                                        <EscalationForm onSubmit={handleFormSubmit} />
                                    )}

                                    {/* Success Message */}
                                    {msg.type === 'success' && (
                                        <div className="flex items-start gap-4">
                                            <div className="p-2 bg-green-500/10 rounded-full border border-green-500/20">
                                                <CheckCircle className="w-6 h-6 text-green-400" />
                                            </div>
                                            <div>
                                                <h4 className="text-white font-bold text-lg mb-1">Request Sent Successfully</h4>
                                                <p className="text-gray-400 text-sm">{msg.content}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Rating Component */}
                                    {msg.type === 'rating' && (
                                        <StarRating onSubmit={handleRate} />
                                    )}

                                    <div className="flex items-center gap-1 mt-2 px-1">
                                        <span className="text-[10px] text-gray-500">
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        {msg.sender === 'user' && (
                                            <CheckCheck className="w-3 h-3 text-indigo-400" />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {isAiTyping && (
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-[#0F172A] border border-white/10 flex items-center justify-center mt-2">
                                <Bot className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div className="bg-[#0F172A] border border-white/10 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 md:p-6 bg-[#020617] border-t border-white/5 relative z-30">
                    <div className="max-w-4xl mx-auto flex items-end gap-3 bg-[#0F172A] border border-white/10 rounded-2xl p-2 shadow-lg ring-1 ring-white/5 focus-within:ring-indigo-500/50 transition-all">
                        <button className="p-3 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors">
                            <Paperclip className="w-5 h-5" />
                        </button>

                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage();
                                }
                            }}
                            placeholder="Type a message..."
                            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-500 max-h-32 py-3 resize-none scrollbar-hide"
                            rows={1}
                        />

                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setVoiceLang(prev => prev === 'ar-EG' ? 'en-US' : 'ar-EG')}
                                className={`text-[10px] font-bold px-2 py-1 rounded border transition-all ${voiceLang === 'ar-EG'
                                    ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400'
                                    : 'bg-white/5 border-white/10 text-gray-500'}`}
                                title="تبديل اللغة / Switch Language"
                            >
                                {voiceLang === 'ar-EG' ? 'AR' : 'EN'}
                            </button>
                            <button className="p-3 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors">
                                <Smile className="w-5 h-5" />
                            </button>
                            {input.trim() ? (
                                <button
                                    onClick={handleSendMessage}
                                    className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            ) : (
                                <button
                                    onClick={handleVoiceInput}
                                    className={`p-3 rounded-xl transition-all ${isListening
                                        ? 'bg-red-600 text-white animate-pulse'
                                        : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                                    title={isListening ? (voiceLang === 'ar-EG' ? 'جاري الاستماع...' : 'Listening...') : (voiceLang === 'ar-EG' ? 'اضغط للتحدث' : 'Click to talk')}
                                >
                                    <Mic className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-Component for the Escalation Form
const EscalationForm: React.FC<{ onSubmit: (data: EscalationData) => void }> = ({ onSubmit }) => {
    const [step, setStep] = useState(1);
    const [data, setData] = useState<EscalationData>({
        name: '', email: '', phone: '', userType: null, description: ''
    });

    const isCompany = data.userType === 'company';
    const isStudent = data.userType === 'student';

    const handleNext = () => setStep(prev => prev + 1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(data);
    };

    return (
        <div className="w-full bg-black/20 rounded-xl p-4 border border-white/5">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-400" />
                Support Request
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
                {step === 1 && (
                    <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Contact Info</label>
                        <input
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                            placeholder="Full Name"
                            value={data.name}
                            onChange={e => setData({ ...data, name: e.target.value })}
                            required
                        />
                        <input
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                            placeholder="Email Address"
                            type="email"
                            value={data.email}
                            onChange={e => setData({ ...data, email: e.target.value })}
                            required
                        />
                        <input
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                            placeholder="Phone Number (Optional)"
                            value={data.phone}
                            onChange={e => setData({ ...data, phone: e.target.value })}
                        />
                        <button type="button" onClick={handleNext} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg mt-2 transition-colors">
                            Next Step
                        </button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">I represent...</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setData({ ...data, userType: 'student' })}
                                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${isStudent ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-400'}`}
                            >
                                <GraduationCap className="w-6 h-6" />
                                <span className="text-sm font-medium">Student</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setData({ ...data, userType: 'company' })}
                                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${isCompany ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-400'}`}
                            >
                                <Building2 className="w-6 h-6" />
                                <span className="text-sm font-medium">Company</span>
                            </button>
                        </div>
                        {data.userType && (
                            <button type="button" onClick={handleNext} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg mt-2 transition-colors">
                                Next Step
                            </button>
                        )}
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Details</label>
                        {isStudent && (
                            <>
                                <input placeholder="Institution / School" value={data.institution || ''} onChange={e => setData({ ...data, institution: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" />
                                <input placeholder="Field of Study" value={data.fieldOfStudy || ''} onChange={e => setData({ ...data, fieldOfStudy: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" />
                            </>
                        )}
                        {isCompany && (
                            <>
                                <input placeholder="Company Name" value={data.companyName || ''} onChange={e => setData({ ...data, companyName: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" />
                                <input placeholder="Job Title" value={data.jobTitle || ''} onChange={e => setData({ ...data, jobTitle: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" />
                            </>
                        )}
                        <textarea
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors h-24 resize-none"
                            placeholder="Please describe your issue..."
                            value={data.description}
                            onChange={e => setData({ ...data, description: e.target.value })}
                            required
                        />
                        <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg mt-2 transition-colors shadow-lg shadow-green-900/20">
                            Submit Request
                        </button>
                    </motion.div>
                )}
            </form>
        </div>
    );
};
