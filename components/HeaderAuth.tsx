import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AIAssistant';
import Button from './Button';

const HeaderAuth: React.FC = () => {
    const { isAuthenticated, currentUser, login, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        setIsOpen(false);
        navigate('/');
    };

    if (isAuthenticated && currentUser) {
        return (
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-brand-primary rounded-full p-0.5 transition-all"
                    id="user-menu-button"
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                >
                    <img
                        className="h-9 w-9 rounded-full object-cover border-2 border-brand-primary"
                        src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256'}
                        alt={currentUser.name || 'User Profile'}
                        referrerPolicy="no-referrer"
                    />
                </button>

                {isOpen && (
                    <div
                        className="absolute right-0 mt-2 w-48 rounded-md bg-brand-light-bg border border-brand-border shadow-lg py-1 z-50 animate-fade-in"
                        role="menu"
                        aria-orientation="vertical"
                        aria-labelledby="user-menu-button"
                    >
                        <div className="px-4 py-2 border-b border-brand-border">
                            <p className="text-sm font-semibold text-white truncate">{currentUser.name || 'Member'}</p>
                            <p className="text-xs text-slate-400 truncate">{currentUser.email || 'guardian@cyber.org'}</p>
                            <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-brand-primary/10 text-brand-primary rounded">
                                {currentUser.tier} Plan
                            </span>
                        </div>
                        <Link
                            to="/settings"
                            onClick={() => setIsOpen(false)}
                            className="block px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors"
                            role="menuitem"
                        >
                            My Profile
                        </Link>
                        {currentUser.role === 'Admin' && (
                            <Link
                                to="/admin"
                                onClick={() => setIsOpen(false)}
                                className="block px-4 py-2 text-sm text-brand-primary hover:bg-slate-700/50 transition-colors font-medium"
                                role="menuitem"
                            >
                                Admin Panel
                            </Link>
                        )}
                        <button
                            onClick={handleLogout}
                            className="w-full text-left block px-4 py-2 text-sm text-red-400 hover:bg-slate-700/50 hover:text-red-300 transition-colors border-t border-brand-border"
                            role="menuitem"
                        >
                            Sign Out
                        </button>
                    </div>
                )}
            </div>
        );
    }

    return (
        <Button onClick={login} variant="primary" size="sm">
            Sign In
        </Button>
    );
};

export default HeaderAuth;
