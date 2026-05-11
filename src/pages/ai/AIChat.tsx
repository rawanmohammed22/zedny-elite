import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    Mic,
    Paperclip,
    Bot,
    User,
    Clock,
    Plus,
    Monitor,
    Video,
    FileText,
    CreditCard,
    ChevronRight,
    Sparkles,
    Menu,
    X,
    MessageSquare,
    CheckCircle,
    Building2,
    GraduationCap
} from 'lucide-react';
import { ENDPOINTS } from '../../config';
import { useReports } from '../../contexts/ReportContext';
import { useAuth } from '../../contexts/AuthContext';
import { StarRating } from '../../components/chat/StarRating';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Alert {
    title: string;
    desc: string;
}

interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    category?: 'Tech' | 'Media' | 'Content' | 'Commercial';
    timestamp: string;
    type?: 'text' | 'escalation_prompt' | 'escalation_form' | 'success' | 'rating';
}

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

export const AIChat: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { addReport } = useReports();
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [voiceLang, setVoiceLang] = useState<'ar-EG' | 'en-US'>('ar-EG');
    const [incidentState, setIncidentState] = useState<any>(null); // State for support flow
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

        recognition.lang = voiceLang; // Dynamic language: ar-EG or en-US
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

    const [aiSummary, setAiSummary] = useState<string>('');
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'ai',
            content: "Hello! I'm ready to help. You can ask me about creating new content, technical issues, or commercial reports.",
            timestamp: 'Just now'
        }
    ]);
    const [uiAlert, setUiAlert] = useState<Alert | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const detectCategory = (text: string): 'Tech' | 'Media' | 'Content' | 'Commercial' => {
        const lower = text.toLowerCase();
        if (lower.includes('video') || lower.includes('design')) return 'Media';
        if (lower.includes('course') || lower.includes('write')) return 'Content';
        if (lower.includes('price') || lower.includes('sell')) return 'Commercial';
        return 'Tech';
    }

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: 'Just now'
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        const category = detectCategory(userMsg.content);

        try {
            const response = await fetch(ENDPOINTS.CHAT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userMsg.content,
                    department: category.toLowerCase(),
                    incident_state: incidentState,
                    user_email: user?.email // Pass the logged-in user's email
                }),
            });

            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();

            // Text to display
            const fullText = data.answer || "I received an empty response.";
            const aiMsgId = (Date.now() + 1).toString();

            // 1. Stop "Thinking" indicator
            setIsTyping(false);

            // 2. Add Empty AI Message
            const aiMsg: Message = {
                id: aiMsgId,
                role: 'ai',
                content: "",
                category: data.incident_state?.category || category, // Sync with backend if available
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, aiMsg]);

            // 3. Simulate Streaming (Typing Effect)
            let i = 0;
            const typingSpeed = 15; // ms per char (faster is better for long text)

            const typingInterval = setInterval(() => {
                setMessages(prev => prev.map(msg => {
                    if (msg.id === aiMsgId) {
                        return { ...msg, content: fullText.substring(0, i + 1) };
                    }
                    return msg;
                }));

                i++;

                if (i >= fullText.length) {
                    clearInterval(typingInterval);

                    // 4. Trigger Escalation Form immediately AFTER typing finishes
                    if (data.should_escalate || data.action_required === 'show_escalation_form') {
                        setTimeout(() => {
                            const formMsg: Message = {
                                id: (Date.now() + 2).toString(),
                                role: 'ai',
                                content: data.incident_state?.language === 'ar'
                                    ? "من فضلك سجل بيانات التواصل في النموذج أدناه ليقوم أحد مهندسينا بالتواصل معك فوراً."
                                    : "Please fill in your contact details in the form below so one of our engineers can contact you immediately.",
                                type: 'escalation_form',
                                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            };
                            setMessages(prev => [...prev, formMsg]);
                        }, 500);
                    }

                    // Update Incident State
                    if (data.incident_state) {
                        setIncidentState(data.incident_state);
                    }
                    // Capture AI Summary from context_used (returned by /chat)
                    if (data.context_used) {
                        setAiSummary(data.context_used);
                    }
                }
            }, typingSpeed);

        } catch (error) {
            console.error("Error calling backend:", error);
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: "I apologize, but I'm unable to connect to the server right now. Please ensure the backend is running.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorMsg]);
            setIsTyping(false); // Stop typing on error
        } finally {
            // setIsTyping(false) handled inside for smooth transition
        }
    };

    const handleEscalationResponse = (response: 'yes' | 'no') => {
        if (response === 'yes') {
            const formMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: "Please provide a few details so I can route your request to the right team.",
                type: 'escalation_form',
                timestamp: 'Just now'
            };
            setMessages(prev => [...prev, formMsg]);
        } else {
            const continueMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: "Understood. Let's continue. How else can I assist you?",
                timestamp: 'Just now'
            };
            setMessages(prev => [...prev, continueMsg]);
        }
    };

    const handleFormSubmit = (data: EscalationData) => {
        // Logic: AI Intent (incidentState.category) takes priority for routing.
        // Fallback: If AI is neutral but user selects 'company', assume Sales.
        const detectedCategory = incidentState?.category?.toLowerCase();
        const department = (detectedCategory === 'sales' || detectedCategory === 'tech')
            ? detectedCategory
            : (data.userType === 'company' ? 'sales' : 'tech');

        addReport({
            customerId: data.email,
            customerName: data.name,
            title: `${department === 'sales' ? 'Sales Inquiry' : 'Tech Support'}: ${data.userType}`,
            description: aiSummary || incidentState?.problem_description || "No summary available.",
            department: department as any,
            status: 'pending',
            priority: 'medium',
            userType: data.userType || undefined,
            history: messages.map(m => `${m.role.toUpperCase()}: ${m.content}`),
            userDetails: {
                institution: data.institution,
                grade: data.grade,
                fieldOfStudy: data.fieldOfStudy,
                companyName: data.companyName,
                jobTitle: data.jobTitle,
                phone: data.phone
            }
        });

        const successMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'ai',
            content: "شكراً لك. تم إرسال طلبك إلى الفريق المختص بنجاح. ستتلقى رداً عبر البريد الإلكتروني في أقرب وقت ممكن.",
            type: 'success',
            timestamp: 'Just now'
        };
        setMessages(prev => [...prev, successMsg]);

        // 5. Trigger Rating System after success
        setTimeout(() => {
            const ratingMsg: Message = {
                id: (Date.now() + 2).toString(),
                role: 'ai',
                content: "feedback_trigger",
                type: 'rating',
                timestamp: 'Just now'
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
                    message: "User rated resolution flow in AI Assistant",
                    history: messages.map(m => m.content).slice(-5),
                    session_id: incidentState?.session_id || "GUEST_SESSION",
                    user_email: user?.email || "guest@example.com"
                })
            });
        } catch (error) {
            console.error("Failed to save rating", error);
        }
    };

    const categories = [
        { name: 'Tech', icon: Monitor, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-500/20' },
        { name: 'Media', icon: Video, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-500/20' },
        { name: 'Content', icon: FileText, color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-500/20' },
        { name: 'Commercial', icon: CreditCard, color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-500/20' },
    ];

    return (
        <div className="flex h-screen bg-[#020617] text-white overflow-hidden font-sans relative selection:bg-indigo-500/30">
            {/* Ambient Background Effects */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-indigo-900/10 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[120px]" />
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="p-2 bg-[#0F172A]/80 backdrop-blur border border-white/10 rounded-lg text-white shadow-lg"
                >
                    {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Sidebar (same as before) */}
            <div className={`fixed inset-y-0 left-0 w-80 bg-[#0F172A]/80 backdrop-blur-xl border-r border-white/10 flex-col z-40 transform transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Header */}
                <div className="h-20 flex items-center px-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg blur opacity-50" />
                            <div className="relative w-9 h-9 rounded-lg bg-[#0F172A] flex items-center justify-center border border-white/10">
                                <Bot className="w-5 h-5 text-indigo-400" />
                            </div>
                        </div>
                        <span className="font-bold text-lg tracking-tight">AI Assistant</span>
                    </div>
                </div>

                {/* New Chat Button */}
                <div className="p-5">
                    <button className="w-full h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20 text-sm font-semibold">
                        <Plus className="w-4 h-4" />
                        New Conversation
                    </button>
                </div>

                {/* History */}
                <div className="flex-1 overflow-y-auto px-3 space-y-1 scrollbar-thin scrollbar-thumb-white/10">
                    <div className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Recent History</div>
                    {[1, 2, 3].map((i) => (
                        <button key={i} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 flex items-center gap-3 transition-colors group border border-transparent hover:border-white/5">
                            <Clock className="w-4 h-4 text-gray-600 group-hover:text-indigo-400 transition-colors" />
                            <span className="text-sm text-gray-400 group-hover:text-gray-200 truncate font-medium">System Optimization...</span>
                        </button>
                    ))}
                </div>

                {/* User Profile */}
                <div className="p-5 border-t border-white/5 bg-[#0F172A]/50">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 flex items-center justify-center shadow-lg">
                            <User className="w-4 h-4 text-gray-300" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-white">Guest User</p>
                            <p className="text-xs text-gray-500">Pro Plan</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col relative z-10 w-full">

                {/* Top Categories */}
                <div className="h-16 md:h-20 flex items-center justify-end px-6 gap-3 md:gap-4 absolute top-0 right-0 w-full z-20 pointer-events-none">
                    <div className="pointer-events-auto flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide max-w-[calc(100vw-80px)]">
                        {categories.map(cat => (
                            <div key={cat.name} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md ${cat.bg} ${cat.color} ${cat.border} shadow-sm whitespace-nowrap`}>
                                <cat.icon className="w-3 h-3" />
                                {cat.name}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 pt-20 space-y-8 scroll-smooth scrollbar-thin scrollbar-thumb-white/10">
                    {messages.map((msg) => (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={msg.id}
                            className={`flex gap-4 md:gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                        >

                            {/* Avatar */}
                            <div className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg ${msg.role === 'ai' ? 'bg-[#0F172A] border border-white/10' : 'bg-indigo-600'}`}>
                                {msg.role === 'ai' ? <Bot className="w-5 h-5 md:w-6 md:h-6 text-indigo-400" /> : <User className="w-5 h-5 md:w-6 md:h-6 text-white" />}
                            </div>

                            {/* Bubble Logic */}
                            <div className="max-w-[95%] md:max-w-2xl w-full">
                                <div className={`rounded-2xl p-5 md:p-6 shadow-xl ${msg.role === 'user'
                                    ? 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-tr-none'
                                    : 'bg-[#0F172A]/80 backdrop-blur-xl text-gray-200 border border-white/10 rounded-tl-none ring-1 ring-white/5'
                                    }`}>

                                    {/* Standard Text or Typed messages */}
                                    {(!msg.type || msg.type === 'text') && (
                                        <>
                                            {msg.category && (
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 text-[10px] md:text-xs font-medium mb-3 border border-white/10">
                                                    <Sparkles className="w-3 h-3 text-amber-400" />
                                                    <span className="text-gray-300 uppercase tracking-wide">{msg.category} Analysis</span>
                                                </div>
                                            )}
                                            <div className="leading-[1.8] text-sm md:text-base font-medium tracking-normal" dir="auto">
                                                <ReactMarkdown
                                                    remarkPlugins={[remarkGfm]}
                                                    components={{
                                                        p: ({ node, ...props }) => <p className="mb-3 last:mb-0" dir="auto" {...props} />,
                                                        ul: ({ node, ...props }) => <ul className="list-disc pl-4 pr-4 space-y-1.5 mb-3" dir="auto" {...props} />,
                                                        ol: ({ node, ...props }) => <ol className="list-decimal pl-4 pr-4 space-y-1.5 mb-3" dir="auto" {...props} />,
                                                        li: ({ node, ...props }) => <li className="pl-1 pr-1" {...props} />,
                                                        strong: ({ node, ...props }) => <span className="font-bold text-white" {...props} />,
                                                        h1: ({ node, ...props }) => <h1 className="text-xl font-bold mb-4 text-white" dir="auto" {...props} />,
                                                        h2: ({ node, ...props }) => <h2 className="text-lg font-bold mb-3 text-white" dir="auto" {...props} />,
                                                        h3: ({ node, ...props }) => <h3 className="text-base font-bold mb-2 text-white" dir="auto" {...props} />,
                                                    }}
                                                >
                                                    {msg.content}
                                                </ReactMarkdown>
                                            </div>
                                        </>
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

                                    <div className={`text-[10px] md:text-xs mt-3 font-medium opacity-60`}>{msg.timestamp}</div>
                                </div>
                            </div>

                        </motion.div>
                    ))}

                    {isTyping && (
                        <div className="flex gap-4 md:gap-6">
                            <div className="w-10 h-10 rounded-xl bg-[#0F172A] border border-white/10 flex items-center justify-center shadow-lg">
                                <Bot className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div className="bg-[#0F172A]/80 backdrop-blur-xl px-4 py-3 rounded-2xl border border-white/10 flex items-center gap-1.5">
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} className="h-4" />
                </div>

                {/* Input Area */}
                <div className="p-4 md:p-6 pb-6 md:pb-8 relative z-30">
                    <div className="max-w-4xl mx-auto relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-blue-500/20 blur-xl rounded-[2rem] group-hover:opacity-75 transition-opacity opacity-50 pointer-events-none" />

                        <div className="relative bg-[#0F172A]/90 backdrop-blur-2xl border border-white/10 rounded-[1.5rem] p-2 flex items-end shadow-2xl ring-1 ring-white/5 focus-within:ring-indigo-500/50 transition-all">
                            <button className="p-3 text-gray-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors">
                                <Paperclip className="w-5 h-5" />
                            </button>
                            <textarea
                                className="flex-1 bg-transparent border-0 focus:ring-0 text-white placeholder-gray-500 max-h-32 py-3.5 px-3 resize-none font-medium scrollbar-hide"
                                placeholder="Message ZEDNY AI..."
                                rows={1}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                            />
                            <div className="flex items-center gap-2 pb-1.5 pr-1.5">
                                <button
                                    onClick={() => setVoiceLang(prev => prev === 'ar-EG' ? 'en-US' : 'ar-EG')}
                                    className={`text-[10px] font-bold px-2 py-1 rounded border transition-all ${voiceLang === 'ar-EG'
                                        ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400'
                                        : 'bg-white/5 border-white/10 text-gray-500'}`}
                                    title="تبديل اللغة / Switch Language"
                                >
                                    {voiceLang === 'ar-EG' ? 'AR' : 'EN'}
                                </button>
                                <button
                                    onClick={handleVoiceInput}
                                    className={`p-2.5 rounded-xl transition-all duration-300 ${isListening
                                        ? 'bg-red-600 text-white animate-pulse'
                                        : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
                                    title={isListening ? (voiceLang === 'ar-EG' ? 'جاري الاستماع...' : 'Listening...') : (voiceLang === 'ar-EG' ? 'اضغط للتحدث' : 'Click to talk')}
                                >
                                    <Mic className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim() && !isTyping}
                                    className={`p-2.5 rounded-xl transition-all duration-300 ${input.trim()
                                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105'
                                        : 'bg-white/5 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Dashboard Alert */}
                <AnimatePresence>
                    {uiAlert && (
                        <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="absolute bottom-28 right-6 max-w-sm w-full bg-[#0F172A]/95 backdrop-blur-xl border border-indigo-500/30 rounded-2xl p-0 shadow-2xl shadow-indigo-900/40 overflow-hidden z-50 ring-1 ring-white/10"
                        >
                            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600" />
                            <div className="p-5">
                                <h4 className="flex items-center gap-2 text-white font-bold mb-2">
                                    <div className="p-1.5 rounded-lg bg-indigo-500/10">
                                        <Sparkles className="w-4 h-4 text-indigo-400" />
                                    </div>
                                    {uiAlert.title}
                                </h4>
                                <p className="text-sm text-gray-400 mb-5 leading-relaxed">{uiAlert.desc}</p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => navigate('/dashboard-choice')}
                                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
                                    >
                                        View Dashboard <ChevronRight className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setUiAlert(null)}
                                        className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-sm font-medium text-gray-400 hover:text-white rounded-xl transition-colors border border-white/5"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

// Sub-Component for the Escalation Form
const EscalationForm: React.FC<{ onSubmit: (data: EscalationData) => void }> = ({ onSubmit }) => {
    const [step, setStep] = useState(1);
    const [data, setData] = useState<EscalationData>({
        name: '', email: '', phone: '', userType: null, description: 'AI_GENERATED'
    });

    const isCompany = data.userType === 'company';
    const isStudent = data.userType === 'student';

    const handleNext = () => setStep(prev => prev + 1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(data);
    };

    return (
        <div className="w-full bg-black/20 rounded-2xl p-6 border border-white/10 shadow-2xl backdrop-blur-md">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center justify-end gap-3 text-right">
                التواصل مع المختصين
                <div className="p-2 bg-indigo-500/20 rounded-lg">
                    <MessageSquare className="w-5 h-5 text-indigo-400" />
                </div>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
                {step === 1 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 text-right">
                        <div className="space-y-1">
                            <label className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mr-1">الاسم الكامل</label>
                            <input
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all text-right"
                                placeholder="أدخل اسمك"
                                value={data.name}
                                onChange={e => setData({ ...data, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mr-1">البريد الإلكتروني</label>
                            <input
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all text-right"
                                placeholder="example@domain.com"
                                type="email"
                                value={data.email}
                                onChange={e => setData({ ...data, email: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mr-1">رقم الهاتف</label>
                            <input
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all text-right"
                                placeholder="مثال: 01234567890"
                                value={data.phone}
                                onChange={e => setData({ ...data, phone: e.target.value })}
                                required
                            />
                        </div>
                        <button type="button" onClick={handleNext} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl mt-4 transition-all shadow-lg shadow-indigo-500/25 active:scale-[0.98]">
                            متابعة
                        </button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 text-right">
                        <label className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mr-1">نظام الاشتراك</label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setData({ ...data, userType: 'student' })}
                                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-300 ${isStudent ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10' : 'bg-white/5 border-white/5 hover:bg-white/10 text-gray-400'}`}
                            >
                                <GraduationCap className={`w-8 h-8 ${isStudent ? 'text-white' : 'text-gray-500'}`} />
                                <span className={`text-xs font-bold ${isStudent ? 'text-white' : 'text-gray-400'}`}>فردي</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setData({ ...data, userType: 'company' })}
                                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-300 ${isCompany ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10' : 'bg-white/5 border-white/5 hover:bg-white/10 text-gray-400'}`}
                            >
                                <Building2 className={`w-8 h-8 ${isCompany ? 'text-white' : 'text-gray-500'}`} />
                                <span className={`text-xs font-bold ${isCompany ? 'text-white' : 'text-gray-400'}`}>مؤسسة / عمل</span>
                            </button>
                        </div>

                        {data.userType && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 pt-2">
                                {isStudent ? (
                                    <div className="space-y-1">
                                        <label className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mr-1">الجهة التعليمية</label>
                                        <input
                                            placeholder="اسم المدرسة أو الجامعة"
                                            value={data.institution || ''}
                                            onChange={e => setData({ ...data, institution: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 text-right"
                                            required
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        <label className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mr-1">اسم الشركة</label>
                                        <input
                                            placeholder="أدخل اسم شركتك"
                                            value={data.companyName || ''}
                                            onChange={e => setData({ ...data, companyName: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 text-right"
                                            required
                                        />
                                    </div>
                                )}
                                <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl mt-4 transition-all shadow-xl shadow-green-900/20 active:scale-[0.98] flex flex-row-reverse items-center justify-center gap-2">
                                    <CheckCircle className="w-5 h-5" />
                                    إرسال الطلب
                                </button>
                            </motion.div>
                        )}

                        <button type="button" onClick={() => setStep(1)} className="w-full text-xs text-gray-500 hover:text-gray-300 font-medium py-2 transition-colors">
                            العودة للسابق
                        </button>
                    </motion.div>
                )}
            </form>
        </div>
    );
};
