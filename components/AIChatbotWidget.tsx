import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AISparkleChatIcon, XIcon, PaperAirplaneIcon } from '../constants/icons';
import { AIChatMessage } from '../types';
import Button from './Button';

const ChatMessageDisplay: React.FC<{ message: AIChatMessage, isTyping?: boolean }> = ({ message, isTyping = false }) => {
    const isModel = message.role === 'model';
    return (
        <div className={`flex items-start gap-3 ${isModel ? '' : 'justify-end'}`}>
            {isModel && (
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0 mt-1">
                    <AISparkleChatIcon className="w-5 h-5 text-brand-primary" />
                </div>
            )}
            <div className={`max-w-md p-3 rounded-lg ${isModel ? 'bg-slate-700 text-slate-200' : 'bg-brand-primary text-brand-navy'}`}>
                <p className="whitespace-pre-wrap">{message.text}{isTyping ? <span className="animate-blink">|</span> : ''}</p>
            </div>
        </div>
    );
};

const ChatPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [chatHistory, setChatHistory] = useState<AIChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentMessage, setCurrentMessage] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(true);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    
    const suggestedQuestions = [
        "How do I earn a course certificate?",
        "What is the AI Practice Zone?",
        "Tell me about the community leaderboard.",
    ];

    useEffect(() => {
        setChatHistory([
            {
                id: 'init-model-message',
                role: 'model',
                text: "Hello! I'm the AI Assistant for The Cyber Guardian Collective. I can answer questions about our courses, community features, the AI Practice Zone, and more. What can I help you find today?"
            }
        ]);
    }, []);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory, isLoading]);
    
    const handleSend = async (messageText: string) => {
        if (!messageText.trim() || isLoading) return;

        if (showSuggestions) {
            setShowSuggestions(false);
        }

        const userMessage: AIChatMessage = { id: `user-${Date.now()}`, role: 'user', text: messageText.trim() };
        const currentHistory = [...chatHistory];
        
        setChatHistory(prev => [...prev, userMessage]);
        setIsLoading(true);
        
        try {
            const systemInstruction = `You are a friendly and helpful AI assistant for The Cyber Guardian Collective, a platform dedicated to digital safety. Your role is to act as a comprehensive knowledge base for the entire site. You can answer user questions about:
- **Community Features**: Explain the community feed, how to create different types of posts (text, photo, poll, video), how the leaderboard works, and how to find upcoming events.
- **Resources & Courses**: Describe the difference between resources and courses. Explain how course progress, quizzes, and certificates work.
- **AI Practice Zone**: Detail what the AI Practice Zone is for and mention that it's an exclusive feature for Annual subscribers.
- **Subscription Plans**: Briefly explain the benefits of the Monthly and Annual plans.
Your goal is to provide clear, concise answers and guide users to the relevant sections of the site. Be supportive, encouraging, and an expert on all things The Cyber Guardian Collective.`;

            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/gemini/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    message: messageText.trim(),
                    history: currentHistory.map(msg => ({ role: msg.role, text: msg.text })),
                    systemInstruction
                })
            });

            if (!res.ok) {
                throw new Error("Failed to communicate with the server-side AI Assistant");
            }

            const data = await res.json();
            const modelMessageId = `model-${Date.now()}`;
            setChatHistory(prev => [...prev, { id: modelMessageId, role: 'model', text: data.text }]);
        } catch (error) {
            console.error("Error sending message:", error);
            setChatHistory(prev => [...prev, { id: `error-${Date.now()}`, role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSend(currentMessage);
        setCurrentMessage('');
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="fixed bottom-24 right-6 z-50 w-96 bg-brand-light-bg rounded-2xl shadow-2xl border border-brand-border flex flex-col h-[70vh] max-h-[600px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chatbot-panel-title"
        >
            <header className="p-4 flex justify-between items-center border-b border-brand-border flex-shrink-0">
                <h2 id="chatbot-panel-title" className="font-semibold text-white flex items-center gap-2">
                    <AISparkleChatIcon className="w-5 h-5 text-brand-primary" />
                    AI Assistant
                </h2>
                <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close Chatbot Panel">
                    <XIcon className="h-5 w-5" />
                </Button>
            </header>
            <div ref={chatContainerRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
                {chatHistory.map((msg, index) => (
                    <ChatMessageDisplay
                        key={msg.id}
                        message={msg}
                        isTyping={isLoading && index === chatHistory.length - 1}
                    />
                ))}
                <AnimatePresence>
                    {showSuggestions && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="pt-2 space-y-2"
                        >
                            <p className="text-xs font-semibold text-slate-400 px-2">Or try one of these:</p>
                            {suggestedQuestions.map(q => (
                                <button
                                    key={q}
                                    onClick={() => handleSend(q)}
                                    className="w-full text-left text-sm text-slate-200 bg-slate-700/50 hover:bg-slate-700 p-2.5 rounded-lg transition-colors"
                                >
                                    {q}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <div className="p-4 border-t border-brand-border flex-shrink-0 bg-slate-900/50 rounded-b-2xl">
                <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                     <input
                        type="text"
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        placeholder="Ask a question..."
                        className="flex-1 bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                        disabled={isLoading}
                    />
                    <Button type="submit" disabled={isLoading || !currentMessage.trim()} size="md" className="!p-2.5">
                        <PaperAirplaneIcon className="w-5 h-5" />
                    </Button>
                </form>
            </div>
        </motion.div>
    );
}

const AIChatbotWidget: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <div className="fixed bottom-6 right-6 z-40">
                <div className="relative group">
                    <motion.button
                        aria-label="Open AI Assistant"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(true)}
                        className="w-14 h-14 bg-brand-primary text-brand-navy rounded-full flex items-center justify-center shadow-lg hover:bg-teal-400 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-navy focus:ring-brand-primary"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <AISparkleChatIcon className="w-7 h-7" />
                    </motion.button>
                     <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                        AI Assistant
                    </div>
                </div>
            </div>
            <AnimatePresence>
                {isOpen && <ChatPanel onClose={() => setIsOpen(false)} />}
            </AnimatePresence>
        </>
    );
};

export default AIChatbotWidget;