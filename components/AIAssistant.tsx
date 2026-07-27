import React, { createContext, useContext, ReactNode, FC, useMemo, useState, useEffect } from 'react';
import { Author, Tier } from '../types';
import Button from './Button';
import { XIcon } from '../constants/icons';

interface AuthContextType {
    currentUser: Author | null | undefined; // null if not logged in, undefined if loading
    isAuthenticated: boolean;
    isLoading: boolean;
    login: () => void;
    logout: () => void;
    updateCurrentUser: (updatedUser: Author) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<Author | null | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isRegister, setIsRegister] = useState(false);

    // Form fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [formLoading, setFormLoading] = useState(false);

    const isAuthenticated = !!currentUser;

    // Fetch profile on load
    const fetchProfile = async () => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            setCurrentUser(null);
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/auth/me', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const user = await res.json();
                setCurrentUser(user);
            } else {
                // Invalid or expired token
                localStorage.removeItem('authToken');
                setCurrentUser(null);
            }
        } catch (err) {
            console.error('Failed to authenticate with backend:', err);
            // On connection failure, keep loaded as offline null
            setCurrentUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const triggerLoginModal = () => {
        setError('');
        setName('');
        setEmail('');
        setPassword('');
        setIsRegister(false);
        setIsModalOpen(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        setCurrentUser(null);
    };

    const updateCurrentUser = (updatedUser: Author) => {
        setCurrentUser(updatedUser);
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setFormLoading(true);

        const url = isRegister ? '/api/auth/register' : '/api/auth/login';
        const body = isRegister 
            ? { name, email, password } 
            : { email, password };

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('authToken', data.token);
                setCurrentUser(data.user);
                setIsModalOpen(false);
            } else {
                setError(data.error || 'An error occurred. Please try again.');
            }
        } catch (err) {
            setError('Connection error. Is the server running?');
        } finally {
            setFormLoading(false);
        }
    };

    const value = useMemo(() => ({
        currentUser,
        isAuthenticated,
        isLoading,
        login: triggerLoginModal,
        logout: handleLogout,
        updateCurrentUser
    }), [currentUser, isAuthenticated, isLoading]);

    return (
        <AuthContext.Provider value={value}>
            {children}

            {/* JWT Sign In / Register Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" role="dialog" aria-modal="true">
                    <div className="bg-brand-light-bg border border-brand-border rounded-xl p-6 w-full max-w-md relative mx-4 shadow-2xl animate-fade-in-up">
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
                            aria-label="Close"
                        >
                            <XIcon className="w-5 h-5" />
                        </button>

                        <h2 className="text-2xl font-bold text-white mb-1">
                            {isRegister ? 'Become a Cyber Guardian' : 'Welcome Back'}
                        </h2>
                        <p className="text-sm text-slate-400 mb-6">
                            {isRegister ? 'Create an account to protect your family online.' : 'Sign in to access your dashboard, courses, and more.'}
                        </p>

                        {error && (
                            <div className="bg-red-500/15 border border-red-500/50 text-red-300 p-3 rounded-lg text-sm mb-4">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            {isRegister && (
                                <div>
                                    <label htmlFor="modal-name" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        id="modal-name"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Elena Rodriguez"
                                        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                                    />
                                </div>
                            )}

                            <div>
                                <label htmlFor="modal-email" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                                <input
                                    type="email"
                                    id="modal-email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="guardian@cyber.org"
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="modal-password" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Password</label>
                                <input
                                    type="password"
                                    id="modal-password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                                />
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full mt-2"
                                disabled={formLoading}
                            >
                                {formLoading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
                            </Button>
                        </form>

                        <div className="mt-6 pt-4 border-t border-brand-border text-center text-sm">
                            <span className="text-slate-400">
                                {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                            </span>
                            <button
                                onClick={() => {
                                    setIsRegister(!isRegister);
                                    setError('');
                                }}
                                className="text-brand-primary font-semibold hover:underline"
                            >
                                {isRegister ? 'Sign In' : 'Create Account'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
