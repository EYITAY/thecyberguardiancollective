import React, { useState } from 'react';
import { useAuth } from './AIAssistant';
import Button from './Button';
import { GuardianShieldIcon } from '../constants/icons';

interface AdminAuthPortalProps {
    onSuccess?: () => void;
}

const AdminAuthPortal: React.FC<AdminAuthPortalProps> = ({ onSuccess }) => {
    const { isAuthenticated, currentUser, updateCurrentUser } = useAuth();
    const [mode, setMode] = useState<'signin' | 'signup' | 'upgrade'>(
        isAuthenticated && currentUser && currentUser.role !== 'Admin' ? 'upgrade' : 'signin'
    );

    // Form fields
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [adminKey, setAdminKey] = useState('CYBER_ADMIN_2026');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const fillDefaultAdmin = () => {
        setEmail('admin@cyberguardian.org');
        setPassword('adminpassword');
        setError('');
    };

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                if (data.user.role !== 'Admin') {
                    setError('Account authenticated, but you do not have Admin role privileges. Switch to "Upgrade Role" or sign up as Admin.');
                    localStorage.setItem('authToken', data.token);
                    updateCurrentUser(data.user);
                    setMode('upgrade');
                } else {
                    localStorage.setItem('authToken', data.token);
                    updateCurrentUser(data.user);
                    setSuccessMsg('Successfully signed in as Administrator!');
                    if (onSuccess) onSuccess();
                }
            } else {
                setError(data.error || 'Invalid credentials. Please check your email and password.');
            }
        } catch (err) {
            setError('Connection failed. Please check your network or server status.');
        } finally {
            setLoading(false);
        }
    };

    const handleAdminSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/admin-register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, adminKey })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('authToken', data.token);
                updateCurrentUser(data.user);
                setSuccessMsg('Admin account created successfully! Redirecting...');
                if (onSuccess) onSuccess();
            } else {
                setError(data.error || 'Failed to create Admin account.');
            }
        } catch (err) {
            setError('Server connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpgradeRole = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/auth/upgrade-to-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ adminKey })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('authToken', data.token);
                updateCurrentUser(data.user);
                setSuccessMsg('Account granted Administrator privileges successfully!');
                if (onSuccess) onSuccess();
            } else {
                setError(data.error || 'Failed to upgrade role. Verify your Admin Access Key.');
            }
        } catch (err) {
            setError('Server connection error.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 my-6 animate-fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                {/* Background decorative ambient glows */}
                <div className="absolute -top-12 -left-12 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center p-3.5 bg-purple-500/10 border border-purple-500/20 rounded-full mb-3 text-purple-400 shadow-inner">
                        <GuardianShieldIcon className="w-10 h-10" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        Administrator Portal
                    </h1>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">
                        Sign in or register to manage site content, user accounts, and security settings.
                    </p>
                </div>

                {/* Mode Selector Tabs */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800 mb-6 text-xs font-semibold">
                    <button
                        type="button"
                        onClick={() => { setMode('signin'); setError(''); setSuccessMsg(''); }}
                        className={`py-2 px-3 rounded-lg transition-all ${mode === 'signin' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                    >
                        Admin Sign In
                    </button>
                    <button
                        type="button"
                        onClick={() => { setMode('signup'); setError(''); setSuccessMsg(''); }}
                        className={`py-2 px-3 rounded-lg transition-all ${mode === 'signup' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                    >
                        Admin Sign Up
                    </button>
                </div>

                {error && (
                    <div className="bg-red-500/15 border border-red-500/40 text-red-300 p-3 rounded-lg text-xs sm:text-sm mb-4 leading-snug">
                        {error}
                    </div>
                )}

                {successMsg && (
                    <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 p-3 rounded-lg text-xs sm:text-sm mb-4 leading-snug">
                        {successMsg}
                    </div>
                )}

                {/* Mode 1: Admin Sign In */}
                {mode === 'signin' && (
                    <form onSubmit={handleSignIn} className="space-y-4">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Admin Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@cyberguardian.org"
                                className="w-full bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    Password
                                </label>
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            />
                        </div>

                        <div className="pt-2 space-y-2">
                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2.5 shadow-lg shadow-purple-600/20"
                                disabled={loading}
                            >
                                {loading ? 'Authenticating Admin...' : 'Sign In to Admin Panel'}
                            </Button>

                            <button
                                type="button"
                                onClick={fillDefaultAdmin}
                                className="w-full text-center text-xs text-slate-400 hover:text-purple-300 py-1 underline transition"
                            >
                                Demo: Quick Fill Default Admin Credentials
                            </button>
                        </div>
                    </form>
                )}

                {/* Mode 2: Admin Sign Up */}
                {mode === 'signup' && (
                    <form onSubmit={handleAdminSignUp} className="space-y-4">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Full Name
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Cyber Administrator"
                                className="w-full bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Admin Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="newadmin@cyberguardian.org"
                                className="w-full bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Password (min 6 characters)
                            </label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Admin Access Key
                            </label>
                            <input
                                type="text"
                                required
                                value={adminKey}
                                onChange={(e) => setAdminKey(e.target.value)}
                                placeholder="CYBER_ADMIN_2026"
                                className="w-full bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">
                                Default security access key: <code className="text-purple-300 bg-slate-950 px-1 py-0.5 rounded">CYBER_ADMIN_2026</code>
                            </p>
                        </div>

                        <div className="pt-2">
                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2.5 shadow-lg shadow-purple-600/20"
                                disabled={loading}
                            >
                                {loading ? 'Creating Admin Account...' : 'Create Admin Account'}
                            </Button>
                        </div>
                    </form>
                )}

                {/* Mode 3: Upgrade existing account to Admin */}
                {mode === 'upgrade' && (
                    <form onSubmit={handleUpgradeRole} className="space-y-4">
                        <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                            <p className="text-slate-400">Signed in as:</p>
                            <p className="font-semibold text-white">{currentUser?.name || currentUser?.email}</p>
                            <p className="text-[11px] text-slate-400">Current Role: <span className="text-brand-primary">{currentUser?.role || 'Member'}</span></p>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Enter Admin Access Key
                            </label>
                            <input
                                type="text"
                                required
                                value={adminKey}
                                onChange={(e) => setAdminKey(e.target.value)}
                                placeholder="CYBER_ADMIN_2026"
                                className="w-full bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">
                                Default security key: <code className="text-purple-300 bg-slate-950 px-1 py-0.5 rounded">CYBER_ADMIN_2026</code>
                            </p>
                        </div>

                        <div className="pt-2">
                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2.5"
                                disabled={loading}
                            >
                                {loading ? 'Granting Admin Privileges...' : 'Grant Admin Privileges'}
                            </Button>
                        </div>
                    </form>
                )}

                <div className="mt-6 pt-4 border-t border-slate-800 text-center">
                    <p className="text-xs text-slate-500">
                        Protected System. Authorized Cyber Guardian Administrators Only.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AdminAuthPortal;
