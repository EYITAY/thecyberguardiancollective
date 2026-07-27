import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AIPersona, AIChatMessage, Author } from '../types';
import { BrainIcon, XIcon } from '../constants/icons';
import Button from './Button';
import useCredits from '../hooks/useCredits';
import { useAuth } from './AIAssistant';

const ComingSoonOverlay: React.FC<{ releaseDate: string }> = ({ releaseDate }) => {
    const formattedDate = new Date(releaseDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
    });
    return (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 rounded-lg z-10">
            <p className="text-white font-bold text-lg mb-1">Coming Soon</p>
            <p className="text-slate-300 text-sm">Available on {formattedDate}</p>
        </div>
    );
};


const PersonaCard: React.FC<{ persona: AIPersona, onSelect: () => void }> = ({ persona, onSelect }) => {
    const isScheduled = persona.releaseDate && new Date(persona.releaseDate) > new Date();

    return (
        <motion.div
            whileHover={!isScheduled ? { scale: 1.05, y: -5 } : {}}
            className={`bg-brand-light-bg border border-brand-border rounded-lg p-5 text-center flex flex-col relative ${isScheduled ? 'cursor-default' : 'cursor-pointer'}`}
            onClick={isScheduled ? undefined : onSelect}
        >
            <div className="text-5xl mb-3">{persona.avatar}</div>
            <h3 className="font-bold text-white text-lg mb-2">{persona.name}</h3>
            <p className="text-slate-400 text-sm flex-grow">{persona.description}</p>
            {isScheduled && <ComingSoonOverlay releaseDate={persona.releaseDate!} />}
        </motion.div>
    );
};

const ChatMessage: React.FC<{ message: AIChatMessage }> = ({ message }) => {
    const isModel = message.role === 'model';
    return (
        <div className={`flex items-start gap-3 ${isModel ? '' : 'justify-end'}`}>
            {isModel && <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0 mt-1">🤖</div>}
            <div className={`max-w-md p-3 rounded-lg ${isModel ? 'bg-slate-700 text-slate-200' : 'bg-brand-primary text-brand-navy'}`}>
                <p className="whitespace-pre-wrap">{message.text}{!isModel && message.text.endsWith('...') ? '' : ''}</p>
            </div>
        </div>
    );
};

const AIPractice: React.FC<{ personas: AIPersona[] }> = ({ personas }) => {
    const { currentUser: user } = useAuth();
    const [selectedPersona, setSelectedPersona] = useState<AIPersona | null>(null);
    const [chatHistory, setChatHistory] = useState<AIChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentMessage, setCurrentMessage] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    // useCredits must be called unconditionally, so we call it even if user is null
    const credits = useCredits(user!);
    const { creditsUsed, monthlyCredits, remainingCredits, useCredit, creditResetDate } = credits;

    const hasCredits = remainingCredits > 0;
    const formattedResetDate = new Date(creditResetDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory, isLoading]);
    
    useEffect(() => {
        // When the user changes, reset the credit state display
        credits.checkAndResetCredits();
    }, [user, credits]);

    const visiblePersonas = useMemo(() => {
        return personas;
    }, [personas]);

    const handleSelectPersona = (persona: AIPersona) => {
        setSelectedPersona(persona);
        setChatHistory([
            {
                id: `init-${Date.now()}`,
                role: 'model',
                text: `Hello! I'm ${persona.name}. ${persona.description} Let's practice. What would you like to discuss?`
            }
        ]);
    };
    
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentMessage.trim() || isLoading || !hasCredits) return;

        useCredit(); // Consume one credit

        const userMessage: AIChatMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            text: currentMessage.trim(),
        };
        const currentHistory = [...chatHistory];
        setChatHistory(prev => [...prev, userMessage]);
        setCurrentMessage('');
        setIsLoading(true);

        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/gemini/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    message: userMessage.text,
                    history: currentHistory.map(msg => ({ role: msg.role, text: msg.text })),
                    systemInstruction: selectedPersona.systemInstruction
                })
            });

            if (!res.ok) {
                throw new Error("Failed to communicate with the server-side AI practice assistant");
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
    
    if (!user) {
        return null;
    }

    if (!selectedPersona) {
        return (
            <div className="animate-fade-in-up">
                <header className="text-center mb-8 md:mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">AI Persona Practice Zone</h1>
                    <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
                        Build confidence for difficult conversations by practicing with our AI-powered personas in a safe, judgment-free environment.
                    </p>
                </header>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visiblePersonas.map(persona => (
                        <PersonaCard key={persona.id} persona={persona} onSelect={() => handleSelectPersona(persona)} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="grid lg:grid-cols-3 gap-6 h-full flex-1 animate-fade-in-up">
            <div className="lg:col-span-2 bg-brand-light-bg border border-brand-border rounded-lg flex flex-col h-[75vh]">
                <header className="p-4 border-b border-brand-border flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="text-3xl">{selectedPersona.avatar}</div>
                        <div>
                            <h2 className="font-bold text-white">{selectedPersona.name}</h2>
                            <p className="text-xs text-slate-400">AI Practice Session</p>
                        </div>
                    </div>
                     <button onClick={() => setSelectedPersona(null)} className="text-slate-400 hover:text-white" aria-label="Close session">
                        <XIcon className="w-6 h-6" />
                    </button>
                </header>
                <div ref={chatContainerRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
                    {chatHistory.map(msg => <ChatMessage key={msg.id} message={msg} />)}
                     {isLoading && (
                        <ChatMessage message={{ id: `loading-${Date.now()}`, role: 'model', text: '...'}} />
                    )}
                </div>
                <div className="p-4 border-t border-brand-border">
                    {!hasCredits ? (
                        <div className="text-center p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                            <p className="font-semibold text-amber-400 text-lg">You're Out of AI Credits</p>
                            <p className="text-sm text-slate-300 mt-1 mb-4">
                                You've used all your credits for this billing cycle. Your credits will reset on <span className="font-semibold text-white">{formattedResetDate}</span>.
                            </p>
                            <Button as={Link} to="/#pricing" className="!bg-brand-secondary !text-amber-900 hover:!bg-yellow-400" size="sm">
                                Upgrade for More Credits
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                            <input
                                type="text"
                                value={currentMessage}
                                onChange={(e) => setCurrentMessage(e.target.value)}
                                placeholder={selectedPersona.promptPlaceholder}
                                className="flex-1 bg-slate-700 border border-slate-600 rounded-lg p-3 text-base text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                                disabled={isLoading || !hasCredits}
                            />
                            <Button type="submit" disabled={isLoading || !currentMessage.trim() || !hasCredits}>
                                Send
                            </Button>
                        </form>
                    )}
                </div>
            </div>
            <aside className="lg:col-span-1 bg-brand-light-bg border border-brand-border rounded-lg p-5 flex flex-col gap-6">
                 <div>
                    <h3 className="font-bold text-white mb-3">AI Credits</h3>
                    <div className="bg-slate-900/50 p-3 rounded-lg">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-semibold text-slate-300">Used this cycle</span>
                            <span className="text-sm font-semibold text-white">{creditsUsed} / {monthlyCredits}</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                            <div 
                                className="bg-brand-primary h-2 rounded-full transition-all duration-300" 
                                style={{ width: `${(creditsUsed / (monthlyCredits || 1)) * 100}%` }}
                            ></div>
                        </div>
                        <p className="text-xs text-slate-400 mt-2 text-center">Resets on {formattedResetDate}</p>
                    </div>
                 </div>
                 <div>
                    <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                        <BrainIcon className="w-5 h-5 text-brand-primary" />
                        Coaching Tips
                    </h3>
                    <div className="space-y-4">
                        {selectedPersona.coachingTips.map(tip => (
                            <div key={tip.title} className="bg-slate-900/50 p-3 rounded-lg">
                                <h4 className="font-semibold text-brand-primary text-sm">{tip.title}</h4>
                                <p className="text-slate-400 text-xs">{tip.tip}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </aside>
        </div>
    );
};

export default AIPractice;
