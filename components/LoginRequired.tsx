import React from 'react';
import { useAuth } from './AIAssistant';
import Button from './Button';
import { GuardianShieldIcon } from '../constants/icons';

const LoginRequired: React.FC = () => {
    const { login } = useAuth();

    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-brand-bg min-h-[60vh] max-w-4xl mx-auto my-12 animate-fade-in">
            <div className="max-w-md w-full bg-brand-light-bg border border-brand-border rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                {/* Decorative glow */}
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="inline-flex items-center justify-center p-5 bg-brand-primary/10 rounded-full mb-6 text-brand-primary">
                    <GuardianShieldIcon className="w-16 h-16" />
                </div>
                
                <h1 className="text-3xl font-extrabold text-white mb-3 tracking-tight">
                    Secure Guardian Area
                </h1>
                
                <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                    Guarding children's digital journeys starts with a secure connection. Please sign in or create a free account to access the AI Practice Zone, interactive resources, courses, and our parent community forums.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button onClick={login} variant="primary" size="lg" className="w-full sm:w-auto px-8 py-3 font-semibold shadow-lg shadow-brand-primary/20">
                        Sign In / Register
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default LoginRequired;
