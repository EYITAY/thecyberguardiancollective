import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { ShieldCheckIcon, CheckIcon, PlusIcon } from '../constants/icons';
import { Course } from '../types';

interface FamilyGamificationHubProps {
    completedCoursesCount: number;
    courses: Course[];
}

const FamilyGamificationHub: React.FC<FamilyGamificationHubProps> = ({ completedCoursesCount, courses }) => {
    // -------------------------------------------------------------
    // State Persistence using localStorage
    // -------------------------------------------------------------
    const [activeTab, setActiveTab] = useState<'index' | 'quiz' | 'challenges'>('index');

    // 1. Household Security Index Checklists
    const [routerChecklist, setRouterChecklist] = useState({
        adminPass: false,
        disableWps: false,
        guestNetwork: false,
        wpaEncryption: false
    });

    const [mediaChecklist, setMediaChecklist] = useState({
        screenFreeTime: false,
        appLimits: false,
        sharingRules: false
    });

    const [passwordChecklist, setPasswordChecklist] = useState({
        mfaEnabled: false,
        passwordManager: false,
        passphraseReplace: false,
        pwnedCheck: false
    });

    // 2. Family Safety Streak
    const [streakCount, setStreakCount] = useState(3); // default starting point
    const [lastCheckedIn, setLastCheckedIn] = useState<string | null>(null);

    // 3. Collective Challenges state
    const [challengeProgress, setChallengeProgress] = useState({
        routerLockdown: 382,
        mediaAgreement: 147,
        hasContributedRouter: false,
        hasContributedMedia: false
    });

    // 4. Cooperative Quiz State
    const [quizStarted, setQuizStarted] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [familyName, setFamilyName] = useState('');
    const [showCertificate, setShowCertificate] = useState(false);
    const [showIndexTooltip, setShowIndexTooltip] = useState(false);
    const [celebrationBadge, setCelebrationBadge] = useState<{ name: string; req: number; icon: string; desc: string } | null>(null);

    // Trigger badge celebration if a new milestone is reached
    useEffect(() => {
        if (completedCoursesCount > 0) {
            const unlocked = badgeMilestones.filter(b => completedCoursesCount >= b.req);
            if (unlocked.length > 0) {
                const highest = unlocked[unlocked.length - 1];
                const key = `family_badge_celebrated_${highest.name}`;
                if (localStorage.getItem(key) !== 'true') {
                    setCelebrationBadge({
                        name: highest.name,
                        req: highest.req,
                        icon: highest.icon,
                        desc: highest.desc || 'An incredible defense accomplishment for your household!'
                    });
                    localStorage.setItem(key, 'true');
                }
            }
        }
    }, [completedCoursesCount]);

    // Load persisted state
    useEffect(() => {
        try {
            const savedRouter = localStorage.getItem('family_router_checklist');
            if (savedRouter && savedRouter !== 'undefined' && savedRouter !== 'null') {
                try {
                    const parsed = JSON.parse(savedRouter);
                    if (parsed && typeof parsed === 'object') setRouterChecklist(parsed);
                } catch(e) {}
            }

            const savedMedia = localStorage.getItem('family_media_checklist');
            if (savedMedia && savedMedia !== 'undefined' && savedMedia !== 'null') {
                try {
                    const parsed = JSON.parse(savedMedia);
                    if (parsed && typeof parsed === 'object') setMediaChecklist(parsed);
                } catch(e) {}
            }

            const savedPasswords = localStorage.getItem('family_password_checklist');
            if (savedPasswords && savedPasswords !== 'undefined' && savedPasswords !== 'null') {
                try {
                    const parsed = JSON.parse(savedPasswords);
                    if (parsed && typeof parsed === 'object') setPasswordChecklist(parsed);
                } catch(e) {}
            }

            const savedStreak = localStorage.getItem('family_safety_streak_v1');
            if (savedStreak && savedStreak !== 'undefined') {
                const parsedStreak = parseInt(savedStreak, 10);
                if (!isNaN(parsedStreak)) setStreakCount(parsedStreak);
            }

            const savedCheckIn = localStorage.getItem('family_safety_last_checkin');
            if (savedCheckIn && savedCheckIn !== 'undefined') setLastCheckedIn(savedCheckIn);

            const savedChallenges = localStorage.getItem('family_collective_challenges');
            if (savedChallenges && savedChallenges !== 'undefined' && savedChallenges !== 'null') {
                try {
                    const parsed = JSON.parse(savedChallenges);
                    if (parsed && typeof parsed === 'object') setChallengeProgress(parsed);
                } catch(e) {}
            }

            const savedQuizState = localStorage.getItem('family_quiz_completed');
            if (savedQuizState) setQuizCompleted(savedQuizState === 'true');

            const savedFamilyName = localStorage.getItem('family_name_cert');
            if (savedFamilyName && savedFamilyName !== 'undefined') setFamilyName(savedFamilyName);
        } catch (e) {
            console.error('Failed to load local storage state', e);
        }
    }, []);

    // Save functions
    const saveRouter = (val: typeof routerChecklist) => {
        setRouterChecklist(val);
        localStorage.setItem('family_router_checklist', JSON.stringify(val));
    };

    const saveMedia = (val: typeof mediaChecklist) => {
        setMediaChecklist(val);
        localStorage.setItem('family_media_checklist', JSON.stringify(val));
    };

    const savePasswords = (val: typeof passwordChecklist) => {
        setPasswordChecklist(val);
        localStorage.setItem('family_password_checklist', JSON.stringify(val));
    };

    // Calculate Household Security Index Score (0 to 100)
    const routerScore = Object.values(routerChecklist).filter(Boolean).length * 8.5; // max 34
    const mediaScore = Object.values(mediaChecklist).filter(Boolean).length * 11; // max 33
    const passwordScore = Object.values(passwordChecklist).filter(Boolean).length * 8.25; // max 33
    const totalSecurityIndex = Math.min(100, Math.round(routerScore + mediaScore + passwordScore));

    // Badge milestones with comprehensive description details
    const badgeMilestones = [
        { name: 'Family Shield Defender', req: 1, icon: '🛡️', desc: 'Unlocked by completing your first cybersecurity course together. Standard shields deployed!' },
        { name: 'Family Cyber Guardian', req: 2, icon: '👪', desc: 'Unlocked by completing 2 cybersecurity courses. Your household has established cooperative vigilance!' },
        { name: 'Family Digital Safety Pioneer', req: 5, icon: '🚀', desc: 'Unlocked by completing 5 cybersecurity courses. Blazing new trails in modern digital preservation!' },
        { name: 'Family Privacy Protector', req: 10, icon: '👑', desc: 'Unlocked by completing all 10 cybersecurity courses. Ultimate crown of safety & security!' }
    ];

    // Find current target badge
    const nextBadgeIndex = badgeMilestones.findIndex(b => completedCoursesCount < b.req);
    const nextBadge = nextBadgeIndex !== -1 ? badgeMilestones[nextBadgeIndex] : null;
    const prevBadgeReq = nextBadgeIndex > 0 ? badgeMilestones[nextBadgeIndex - 1].req : 0;
    const coursesForNext = nextBadge ? nextBadge.req : 10;
    
    // Progress calculation for the ring
    const ringProgress = nextBadge
        ? Math.min(100, Math.round(((completedCoursesCount - prevBadgeReq) / (nextBadge.req - prevBadgeReq)) * 100))
        : 100;

    // SVG Circular Progress Constants
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (ringProgress / 100) * circumference;

    // Streak Check-in function
    const handleCheckIn = () => {
        const todayStr = new Date().toDateString();
        if (lastCheckedIn === todayStr) {
            alert("Your household is checked in and fully protected today! Keep up the great streak tomorrow.");
            return;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        let newStreak = streakCount;
        if (lastCheckedIn === yesterdayStr) {
            newStreak += 1;
        } else {
            // Missed a day or first time, set to 3 or increment
            newStreak = streakCount === 0 ? 1 : streakCount + 1;
        }

        setStreakCount(newStreak);
        setLastCheckedIn(todayStr);
        localStorage.setItem('family_safety_streak_v1', newStreak.toString());
        localStorage.setItem('family_safety_last_checkin', todayStr);
    };

    // Collective challenges contributions
    const contributeChallenge = (type: 'router' | 'media') => {
        let updated = { ...challengeProgress };
        if (type === 'router' && !challengeProgress.hasContributedRouter) {
            updated.routerLockdown += 1;
            updated.hasContributedRouter = true;
        } else if (type === 'media' && !challengeProgress.hasContributedMedia) {
            updated.mediaAgreement += 1;
            updated.hasContributedMedia = true;
        }
        setChallengeProgress(updated);
        localStorage.setItem('family_collective_challenges', JSON.stringify(updated));
    };

    // Quiz scenario database
    const quizQuestions = [
        {
            scenario: "An urgent chat message arrives from 'Uncle Bob' on a new profile: 'Hey! I am stuck at the airport, lost my wallet and passport. Can you quickly buy 3 digital App Store gift cards and send me the codes? Do not tell anyone, I am embarrassed!' What should your family do first?",
            options: [
                "Buy the gift cards immediately because Bob is family and in trouble.",
                "Call Uncle Bob directly on his known, verified mobile phone number to confirm his situation.",
                "Block the sender and report Uncle Bob to the airport security.",
                "Ignore it completely without double-checking."
            ],
            correct: 1,
            explanation: "Scammers frequently hijack accounts or create duplicate profiles to impersonate family members in fake emergencies. Always confirm via a trusted secondary communication method (like a direct voice call) before sending money or codes."
        },
        {
            scenario: "While playing games online, a glowing banner pops up: '🚨 CRITICAL SYSTEM VIRUS DETECTED! PC is infected. Download Free ScanShield Cleaner immediately to save your files!' What is the safest course of action?",
            options: [
                "Click download because you don't want to lose your game files.",
                "Restart the router to purge the virus.",
                "Close the browser tab/app immediately, ignore the notification, and check for official updates in your operating system settings instead.",
                "Send the scanner file to a friend to test if it's real."
            ],
            correct: 2,
            explanation: "Web-based browser pop-ups cannot scan your physical device for viruses. These are 'scareware' campaigns designed to trick families into downloading real adware, ransomware, or trojan horses."
        },
        {
            scenario: "Your child wants to play a popular building game, but the official App Store version costs $6.99. They find a video on YouTube with a link saying: 'Free Game Unlocked Mod APK Download!' How should you address this together?",
            options: [
                "Download the free version to save money, it is probably fine.",
                "Explain that unofficial app marketplaces are major vectors for spyware and trojans, and download the game ONLY through secure, official app stores.",
                "Download it but run a scanner afterwards.",
                "Let the child play it on an older, unused iPad with no connection."
            ],
            correct: 1,
            explanation: "Cracked or modded apps downloaded outside official stores (Google Play or Apple App Store) bypass essential sandboxing security and almost always pack hidden keyloggers, remote access tools, or crypto-miners."
        }
    ];

    const handleQuizOption = (idx: number) => {
        const nextAnswers = [...quizAnswers, idx];
        setQuizAnswers(nextAnswers);

        if (currentQuestion < quizQuestions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            // Check if all answers were correct
            const allCorrect = nextAnswers.every((ans, qIdx) => ans === quizQuestions[qIdx].correct);
            if (allCorrect) {
                setQuizCompleted(true);
                localStorage.setItem('family_quiz_completed', 'true');
            } else {
                alert("Some answers were incorrect. Let's study the recommendations and try again together!");
                setCurrentQuestion(0);
                setQuizAnswers([]);
            }
        }
    };

    const handleResetQuiz = () => {
        setQuizAnswers([]);
        setCurrentQuestion(0);
        setQuizCompleted(false);
        setShowCertificate(false);
        localStorage.removeItem('family_quiz_completed');
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <section className="bg-brand-light-bg border border-brand-border rounded-xl p-6 relative overflow-hidden">
            {/* Ambient visual background flare */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>

            {/* Title & Streak header block */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-brand-primary/10 rounded-xl text-brand-primary">
                        <ShieldCheckIcon className="w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white flex items-center gap-2">
                            <span>Family Guardian Hub</span>
                        </h2>
                        <p className="text-slate-400 text-xs mt-0.5">Protecting your home network & loved ones together</p>
                    </div>
                </div>

                {/* Flame & Progress Ring */}
                <div className="flex items-center gap-6 bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                    {/* Active learning streak */}
                    <div className="flex items-center gap-2">
                        <span className="text-3xl animate-bounce">🔥</span>
                        <div>
                            <p className="text-white text-sm font-extrabold">{streakCount}-Week</p>
                            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Safety Streak</p>
                        </div>
                    </div>

                    <Button onClick={handleCheckIn} variant="secondary" size="sm" className="bg-brand-primary/10 border-brand-primary/20 text-brand-primary hover:bg-brand-primary/25 font-bold">
                        🗓️ Daily Check-In
                    </Button>

                    {/* Progress Ring towards next badge */}
                    {nextBadge && (
                        <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
                            <div className="relative w-16 h-16 flex items-center justify-center">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle
                                        cx="32"
                                        cy="32"
                                        r={radius}
                                        className="text-slate-800"
                                        strokeWidth="4"
                                        stroke="currentColor"
                                        fill="transparent"
                                    />
                                    <circle
                                        cx="32"
                                        cy="32"
                                        r={radius}
                                        className="text-brand-primary transition-all duration-500"
                                        strokeWidth="4"
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                        strokeLinecap="round"
                                        stroke="currentColor"
                                        fill="transparent"
                                    />
                                </svg>
                                <span className="absolute text-xl" title={`Next Badge: ${nextBadge.name}`}>{nextBadge.icon}</span>
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-white text-xs font-extrabold">Next: {nextBadge.icon}</p>
                                <p className="text-slate-400 text-[10px] uppercase font-semibold">{completedCoursesCount}/{nextBadge.req} Courses</p>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Quick overview metric bar with interactive progress ring & tooltip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                <div className="flex items-center gap-4 relative">
                    {/* SVG Progress Ring */}
                    <div 
                        className="relative w-14 h-14 flex-shrink-0 flex items-center justify-center cursor-help group"
                        onMouseEnter={() => setShowIndexTooltip(true)}
                        onMouseLeave={() => setShowIndexTooltip(false)}
                        onClick={() => setShowIndexTooltip(!showIndexTooltip)}
                    >
                        <svg className="w-full h-full transform -rotate-90">
                            <circle
                                cx="28"
                                cy="28"
                                r="24"
                                className="text-slate-800"
                                strokeWidth="3.5"
                                stroke="currentColor"
                                fill="transparent"
                            />
                            <circle
                                cx="28"
                                cy="28"
                                r="24"
                                className="text-brand-secondary transition-all duration-500"
                                strokeWidth="3.5"
                                strokeDasharray={2 * Math.PI * 24}
                                strokeDashoffset={(2 * Math.PI * 24) - (totalSecurityIndex / 100) * (2 * Math.PI * 24)}
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="transparent"
                            />
                        </svg>
                        <span className="absolute text-xs font-black text-white">{totalSecurityIndex}%</span>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-bold flex items-center gap-1.5">
                            <span>Security Index</span>
                            <button 
                                onClick={() => setShowIndexTooltip(!showIndexTooltip)}
                                className="text-brand-secondary hover:text-white transition-colors text-[11px]"
                                title="Score details"
                            >
                                ℹ️
                            </button>
                        </p>
                        <p className="text-slate-300 text-[11px] leading-relaxed mt-0.5">
                            {totalSecurityIndex === 100 ? '🎉 House fully locked!' : 'Interact for point guide'}
                        </p>
                    </div>

                    {/* Interactive Tooltip Popover */}
                    <AnimatePresence>
                        {showIndexTooltip && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute left-0 top-16 z-30 bg-brand-navy border border-brand-secondary/40 p-4 rounded-xl shadow-2xl w-80 text-xs text-slate-300 space-y-3"
                            >
                                <header className="border-b border-slate-800 pb-1.5 flex justify-between items-center">
                                    <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                                        <span>🎯 Point Contribution Breakdown</span>
                                    </h4>
                                    <span className="text-[10px] text-slate-400 font-bold">Total: 100 pts</span>
                                </header>
                                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                                    <div>
                                        <p className="font-extrabold text-brand-primary text-[10px] uppercase tracking-wider">🌐 Router Security Audit (34 pts)</p>
                                        <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-[11px]">
                                            <li className={routerChecklist.adminPass ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Router Admin Credentials: <span className="font-bold">+8.5 pts</span> {routerChecklist.adminPass && '✓'}
                                            </li>
                                            <li className={routerChecklist.disableWps ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Disable WPS & UPnP: <span className="font-bold">+8.5 pts</span> {routerChecklist.disableWps && '✓'}
                                            </li>
                                            <li className={routerChecklist.guestNetwork ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Guest Wi-Fi Setup: <span className="font-bold">+8.5 pts</span> {routerChecklist.guestNetwork && '✓'}
                                            </li>
                                            <li className={routerChecklist.wpaEncryption ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Strong Encryption WPA2/3: <span className="font-bold">+8.5 pts</span> {routerChecklist.wpaEncryption && '✓'}
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="border-t border-slate-800 pt-2">
                                        <p className="font-extrabold text-brand-secondary text-[10px] uppercase tracking-wider">📄 Family Media Agreements (33 pts)</p>
                                        <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-[11px]">
                                            <li className={mediaChecklist.screenFreeTime ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Screen-Free Dinner Hours: <span className="font-bold">+11.0 pts</span> {mediaChecklist.screenFreeTime && '✓'}
                                            </li>
                                            <li className={mediaChecklist.appLimits ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Age App/Time Restrictions: <span className="font-bold">+11.0 pts</span> {mediaChecklist.appLimits && '✓'}
                                            </li>
                                            <li className={mediaChecklist.sharingRules ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Rules for Photo Sharing: <span className="font-bold">+11.0 pts</span> {mediaChecklist.sharingRules && '✓'}
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="border-t border-slate-800 pt-2">
                                        <p className="font-extrabold text-purple-400 text-[10px] uppercase tracking-wider">🔑 Passwords & Credentials (33 pts)</p>
                                        <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-[11px]">
                                            <li className={passwordChecklist.mfaEnabled ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Enable MFA on Accounts: <span className="font-bold">+8.25 pts</span> {passwordChecklist.mfaEnabled && '✓'}
                                            </li>
                                            <li className={passwordChecklist.passwordManager ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Adopt Password Manager: <span className="font-bold">+8.25 pts</span> {passwordChecklist.passwordManager && '✓'}
                                            </li>
                                            <li className={passwordChecklist.passphraseReplace ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Replace with Passphrases: <span className="font-bold">+8.25 pts</span> {passwordChecklist.passphraseReplace && '✓'}
                                            </li>
                                            <li className={passwordChecklist.pwnedCheck ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                                Verify HaveIBeenPwned: <span className="font-bold">+8.25 pts</span> {passwordChecklist.pwnedCheck && '✓'}
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                                <div className="text-[10px] text-slate-500 border-t border-slate-800 pt-2 flex justify-between items-center">
                                    <span>Hover/Click outside to close</span>
                                    <span className="font-black text-brand-secondary">{totalSecurityIndex}/100</span>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="flex items-center gap-3 md:border-l md:border-slate-800 md:pl-4">
                    <div className="text-2xl">🏆</div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Earned Badges</p>
                            {completedCoursesCount > 0 && (
                                <button
                                    onClick={() => {
                                        const unlocked = badgeMilestones.filter(b => completedCoursesCount >= b.req);
                                        if (unlocked.length > 0) {
                                            setCelebrationBadge(unlocked[unlocked.length - 1]);
                                        }
                                    }}
                                    className="text-[9px] px-1 bg-brand-primary/10 border border-brand-primary/20 rounded text-brand-primary hover:bg-brand-primary/25 font-bold transition-colors"
                                    title="Replay badge unlock celebration"
                                >
                                    🎬 Replay
                                </button>
                            )}
                        </div>
                        <p className="text-white text-sm font-extrabold mt-0.5">
                            {completedCoursesCount >= 10 ? '👑 Privacy Protector' : completedCoursesCount >= 5 ? '🚀 Safety Pioneer' : completedCoursesCount >= 2 ? '👪 Cyber Guardian' : completedCoursesCount >= 1 ? '🛡️ Shield Defender' : '🔒 No Badges Yet'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 md:border-l md:border-slate-800 md:pl-4">
                    <div className="text-2xl">👥</div>
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Cooperative Quiz</p>
                        <p className="text-white text-sm font-extrabold mt-0.5">
                            {quizCompleted ? '✅ Certificate Unlocked!' : '⏳ Not Complete'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Tab navigation */}
            <div className="flex gap-2 mb-6 border-b border-slate-800 pb-3">
                <button
                    onClick={() => setActiveTab('index')}
                    className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all ${activeTab === 'index' ? 'bg-brand-primary text-brand-navy border-brand-primary' : 'bg-slate-900/30 text-slate-400 border-transparent hover:text-white'}`}
                >
                    🛡️ Household Security Index
                </button>
                <button
                    onClick={() => setActiveTab('quiz')}
                    className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all ${activeTab === 'quiz' ? 'bg-brand-primary text-brand-navy border-brand-primary' : 'bg-slate-900/30 text-slate-400 border-transparent hover:text-white'}`}
                >
                    👨‍👩‍👧 Cooperative Scenario Quiz
                </button>
                <button
                    onClick={() => setActiveTab('challenges')}
                    className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all ${activeTab === 'challenges' ? 'bg-brand-primary text-brand-navy border-brand-primary' : 'bg-slate-900/30 text-slate-400 border-transparent hover:text-white'}`}
                >
                    🤝 Collective Challenges
                </button>
            </div>

            {/* TAB CONTENT: Security Index Checklists */}
            {activeTab === 'index' && (
                <div className="space-y-6">
                    <p className="text-slate-300 text-sm leading-relaxed">
                        To build up your **Household Security Index**, check off these crucial household defense tasks as you verify them on your home systems together.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Router Checklist */}
                        <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-800">
                            <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                                <span>🌐 Router Security Audit</span>
                            </h3>
                            <div className="space-y-2.5">
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={routerChecklist.adminPass}
                                        onChange={(e) => saveRouter({ ...routerChecklist, adminPass: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Changed default router admin credentials</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={routerChecklist.disableWps}
                                        onChange={(e) => saveRouter({ ...routerChecklist, disableWps: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Disabled WPS and UPnP configurations</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={routerChecklist.guestNetwork}
                                        onChange={(e) => saveRouter({ ...routerChecklist, guestNetwork: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Set up Guest Wi-Fi for IoT/Smart devices</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={routerChecklist.wpaEncryption}
                                        onChange={(e) => saveRouter({ ...routerChecklist, wpaEncryption: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Router uses strong WPA2/WPA3 encryption</span>
                                </label>
                            </div>
                        </div>

                        {/* Media Agreement */}
                        <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-800">
                            <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                                <span>📄 Family Media Agreement</span>
                            </h3>
                            <div className="space-y-2.5">
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={mediaChecklist.screenFreeTime}
                                        onChange={(e) => saveMedia({ ...mediaChecklist, screenFreeTime: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Agreed upon screen-free dinner hours</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={mediaChecklist.appLimits}
                                        onChange={(e) => saveMedia({ ...mediaChecklist, appLimits: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Set age-appropriate app/time restrictions</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={mediaChecklist.sharingRules}
                                        onChange={(e) => saveMedia({ ...mediaChecklist, sharingRules: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Created household rules for photo sharing</span>
                                </label>
                            </div>
                        </div>

                        {/* Password Audit */}
                        <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-800">
                            <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                                <span>🔑 Password & Credential Audit</span>
                            </h3>
                            <div className="space-y-2.5">
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={passwordChecklist.mfaEnabled}
                                        onChange={(e) => savePasswords({ ...passwordChecklist, mfaEnabled: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Enabled MFA on all core family accounts</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={passwordChecklist.passwordManager}
                                        onChange={(e) => savePasswords({ ...passwordChecklist, passwordManager: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Adopted a reputable family password manager</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={passwordChecklist.passphraseReplace}
                                        onChange={(e) => savePasswords({ ...passwordChecklist, passphraseReplace: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Replaced weak passwords with passphrases</span>
                                </label>
                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                                    <input
                                        type="checkbox"
                                        checked={passwordChecklist.pwnedCheck}
                                        onChange={(e) => savePasswords({ ...passwordChecklist, pwnedCheck: e.target.checked })}
                                        className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <span>Verified family emails on HaveIBeenPwned</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: Cooperative Scenario Quiz */}
            {activeTab === 'quiz' && (
                <div>
                    {!quizStarted && !quizCompleted && (
                        <div className="text-center py-6 bg-slate-950/20 rounded-xl border border-dashed border-slate-800">
                            <span className="text-5xl">👨‍👩‍👧‍👦</span>
                            <h3 className="text-lg font-black text-white mt-4">Cooperative Digital Hygiene Quiz</h3>
                            <p className="text-slate-400 text-xs max-w-md mx-auto mt-2 leading-relaxed">
                                Gather your kids and household! Read through 3 key digital safety situations, decide on the best choice together, and earn an exclusive printable Family Certificate of Digital Hygiene!
                            </p>
                            <Button onClick={() => setQuizStarted(true)} className="mt-5" variant="primary">
                                Start Quiz Together
                            </Button>
                        </div>
                    )}

                    {quizStarted && !quizCompleted && (
                        <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-800 animate-fade-in-up">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-[10px] uppercase tracking-wider text-brand-primary font-bold">Question {currentQuestion + 1} of {quizQuestions.length}</span>
                                <span className="text-xs text-slate-500 font-semibold">Interactive Scenario</span>
                            </div>

                            <p className="text-white text-sm font-bold leading-relaxed mb-5">
                                {quizQuestions[currentQuestion].scenario}
                            </p>

                            <div className="space-y-2.5">
                                {quizQuestions[currentQuestion].options.map((opt, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleQuizOption(idx)}
                                        className="w-full text-left p-3.5 rounded-lg bg-slate-950/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs text-slate-200 transition-all duration-200"
                                    >
                                        <div className="flex gap-3 items-start">
                                            <span className="font-extrabold text-brand-primary">{String.fromCharCode(65 + idx)}.</span>
                                            <span>{opt}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {quizCompleted && (
                        <div className="text-center py-6 bg-emerald-950/20 border border-emerald-500/30 rounded-xl">
                            <span className="text-5xl">🏆</span>
                            <h3 className="text-lg font-black text-emerald-400 mt-4">Congratulations, Certified Family Guardians!</h3>
                            <p className="text-slate-300 text-xs max-w-md mx-auto mt-2 leading-relaxed">
                                Your family correctly answered all real-world digital hygiene scenarios. Enter your family's name below to generate your official printable certificate!
                            </p>

                            <div className="max-w-xs mx-auto mt-5 flex gap-2">
                                <input
                                    type="text"
                                    value={familyName}
                                    placeholder="e.g. The Carter Family"
                                    onChange={(e) => {
                                        setFamilyName(e.target.value);
                                        localStorage.setItem('family_name_cert', e.target.value);
                                    }}
                                    className="flex-1 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-white px-3 focus:outline-none focus:border-brand-primary"
                                />
                                <Button onClick={() => setShowCertificate(true)} variant="primary" size="sm" disabled={!familyName}>
                                    Generate
                                </Button>
                            </div>

                            <button onClick={handleResetQuiz} className="text-xs text-slate-500 hover:text-white underline mt-4 block mx-auto">
                                Retake Quiz
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* TAB CONTENT: Collective Challenges */}
            {activeTab === 'challenges' && (
                <div className="space-y-4">
                    <p className="text-slate-300 text-sm leading-relaxed">
                        Join hands with the global community of Guardians. As families complete defense audits, contribution numbers climb collectively to hit worldwide protective milestones!
                    </p>

                    <div className="space-y-4">
                        {/* Challenge 1 */}
                        <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">🌐</span>
                                    <h4 className="font-black text-white text-sm">Global Router Security Audit Drive</h4>
                                </div>
                                <p className="text-slate-400 text-xs mt-1">Goal: 500 households to lock down default admin keys and disable vulnerable UPnP protocols.</p>
                                <div className="flex items-center gap-3 mt-3">
                                    <div className="flex-1 bg-slate-800 h-2.5 rounded-full overflow-hidden max-w-xs">
                                        <div className="bg-brand-primary h-full rounded-full" style={{ width: `${(challengeProgress.routerLockdown / 500) * 100}%` }}></div>
                                    </div>
                                    <span className="text-slate-300 text-xs font-bold">{challengeProgress.routerLockdown} / 500 Families</span>
                                </div>
                            </div>
                            <Button
                                onClick={() => contributeChallenge('router')}
                                disabled={challengeProgress.hasContributedRouter}
                                variant={challengeProgress.hasContributedRouter ? 'secondary' : 'primary'}
                                size="sm"
                                className="w-full sm:w-auto"
                            >
                                {challengeProgress.hasContributedRouter ? '✓ Contributed' : 'We Completed This!'}
                            </Button>
                        </div>

                        {/* Challenge 2 */}
                        <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">📄</span>
                                    <h4 className="font-black text-white text-sm">Digital Family Agreements Pledge</h4>
                                </div>
                                <p className="text-slate-400 text-xs mt-1">Goal: 200 households to officially sign screen-free and secure media sharing compacts.</p>
                                <div className="flex items-center gap-3 mt-3">
                                    <div className="flex-1 bg-slate-800 h-2.5 rounded-full overflow-hidden max-w-xs">
                                        <div className="bg-brand-secondary h-full rounded-full" style={{ width: `${(challengeProgress.mediaAgreement / 200) * 100}%` }}></div>
                                    </div>
                                    <span className="text-slate-300 text-xs font-bold">{challengeProgress.mediaAgreement} / 200 Families</span>
                                </div>
                            </div>
                            <Button
                                onClick={() => contributeChallenge('media')}
                                disabled={challengeProgress.hasContributedMedia}
                                variant={challengeProgress.hasContributedMedia ? 'secondary' : 'primary'}
                                size="sm"
                                className="w-full sm:w-auto"
                            >
                                {challengeProgress.hasContributedMedia ? '✓ Contributed' : 'We Completed This!'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Printable Certificate Modal Backdrop */}
            <AnimatePresence>
                {showCertificate && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 print:p-0 overflow-y-auto"
                    >
                        <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.95 }}
                            className="bg-brand-navy border-4 border-brand-secondary/30 rounded-2xl max-w-2xl w-full p-8 shadow-2xl relative border-double my-8 print:my-0 print:border-none print:shadow-none"
                        >
                            {/* Border ribbon aesthetics */}
                            <div className="absolute top-4 left-4 right-4 bottom-4 border border-brand-primary/20 pointer-events-none rounded-lg"></div>

                            {/* Seal/Badge top header */}
                            <div className="text-center mb-6">
                                <span className="text-5xl">🛡️</span>
                                <p className="text-xs font-extrabold uppercase tracking-widest text-brand-primary mt-2">Certified Cyber Guardian Household</p>
                            </div>

                            <div className="text-center space-y-4 relative z-10">
                                <h2 className="text-3xl font-serif font-black text-white italic">Certificate of Digital Hygiene</h2>
                                <p className="text-xs text-slate-400 italic">This official digital document confirms that</p>

                                <div className="border-b border-dashed border-slate-700 py-2 max-w-sm mx-auto">
                                    <p className="text-2xl font-bold text-brand-secondary tracking-wide">{familyName}</p>
                                </div>

                                <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed px-4">
                                    has successfully completed the cooperative scenarios, locked down critical home networking infrastructure, signed a mutual media agreement, and fully dedicated themselves to proactive cybersecurity practices protecting all generations.
                                </p>

                                <div className="grid grid-cols-2 gap-4 pt-6 max-w-md mx-auto text-[10px] text-slate-400 border-t border-slate-800">
                                    <div>
                                        <p className="font-extrabold text-slate-300 uppercase">Verification Date</p>
                                        <p className="mt-1">{new Date().toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <p className="font-extrabold text-slate-300 uppercase">Verification Authority</p>
                                        <p className="mt-1 text-brand-primary">The Cyber Guardian Collective</p>
                                    </div>
                                </div>
                            </div>

                            {/* Modal actions */}
                            <div className="flex gap-3 justify-center mt-8 pt-4 border-t border-slate-800 relative z-10 print:hidden">
                                <Button onClick={handlePrint} variant="primary" size="sm">
                                    🖨️ Print Certificate
                                </Button>
                                <Button onClick={() => setShowCertificate(false)} variant="secondary" size="sm">
                                    Close
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Custom Embedded CSS Styles for Badge Unlocking & Confetti Animations */}
            <style>{`
                @keyframes sunburst {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes scaleBounce {
                    0% { transform: scale(0.3); opacity: 0; }
                    50% { transform: scale(1.1); }
                    75% { transform: scale(0.95); }
                    100% { transform: scale(1); opacity: 1; }
                }
                @keyframes ribbonSlide {
                    0% { transform: translateY(30px); opacity: 0; }
                    100% { transform: translateY(0); opacity: 1; }
                }
                @keyframes confettiFly {
                    0% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 1; }
                    100% { transform: translate(var(--tw-x, 100px), var(--tw-y, -100px)) scale(0.4) rotate(360deg); opacity: 0; }
                }
                @keyframes glowPulse {
                    0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.3); }
                    50% { box-shadow: 0 0 45px rgba(59, 130, 246, 0.7); }
                }
                .animate-sunburst {
                    animation: sunburst 14s linear infinite;
                }
                .animate-scale-bounce {
                    animation: scaleBounce 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                }
                .animate-ribbon-slide {
                    animation: ribbonSlide 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.35s both;
                }
                .animate-glow-pulse {
                    animation: glowPulse 2s ease-in-out infinite;
                }
                .animate-pulse-subtle {
                    animation: pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
            `}</style>

            {/* CSS-Animated Milestone Badge Celebration Modal Overlay */}
            <AnimatePresence>
                {celebrationBadge && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[60] flex items-center justify-center p-4 overflow-y-auto"
                        id="milestone-celebration-backdrop"
                    >
                        {/* Interactive Confetti Burst Array */}
                        <div className="absolute inset-0 pointer-events-none overflow-hidden">
                            {Array.from({ length: 45 }).map((_, i) => {
                                const angle = (i * 360 / 45) + Math.random() * 8;
                                const radian = angle * Math.PI / 180;
                                const velocity = 120 + Math.random() * 160;
                                const targetX = Math.cos(radian) * velocity;
                                const targetY = Math.sin(radian) * velocity - 30;
                                const color = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'][Math.floor(Math.random() * 6)];
                                const delay = Math.random() * 0.25;
                                const size = 6 + Math.random() * 8;
                                return (
                                    <div 
                                        key={i} 
                                        className="absolute rounded-sm pointer-events-none"
                                        style={{
                                            backgroundColor: color,
                                            width: `${size}px`,
                                            height: `${size}px`,
                                            left: '50%',
                                            top: '50%',
                                            '--tw-x': `${targetX}px`,
                                            '--tw-y': `${targetY}px`,
                                            animation: `confettiFly 1.6s cubic-bezier(0.1, 0.8, 0.3, 1) ${delay}s forwards`
                                        } as React.CSSProperties}
                                    />
                                );
                            })}
                        </div>

                        {/* Central Animated Card Container */}
                        <motion.div
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.85, opacity: 0 }}
                            transition={{ type: "spring", damping: 25, stiffness: 180 }}
                            className="bg-brand-navy border-2 border-brand-primary/30 rounded-2xl max-w-md w-full p-8 shadow-2xl relative text-center overflow-hidden animate-glow-pulse"
                        >
                            {/* Spinning sunburst background behind badge */}
                            <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none"></div>
                            <div className="absolute left-1/2 top-[120px] -translate-x-1/2 -translate-y-1/2 w-52 h-52 border border-brand-primary/10 rounded-full animate-sunburst pointer-events-none border-dashed"></div>

                            {/* Unlocked Badge Symbol with Scale-Bounce Animation */}
                            <div className="relative h-28 flex items-center justify-center mb-6">
                                <div className="text-7xl p-6 bg-slate-900/60 rounded-full border-2 border-brand-secondary/40 shadow-inner inline-block animate-scale-bounce">
                                    {celebrationBadge.icon}
                                </div>
                            </div>

                            {/* Celebration Text Information */}
                            <div className="space-y-4 relative z-10">
                                <div className="inline-block px-3 py-1 bg-brand-primary/10 border border-brand-primary/30 rounded-full animate-ribbon-slide">
                                    <span className="text-[10px] uppercase font-bold tracking-widest text-brand-primary">🏆 Milestone Unlocked</span>
                                </div>
                                <h3 className="text-2xl font-black text-white italic tracking-wide">
                                    {celebrationBadge.name}
                                </h3>
                                <p className="text-slate-300 text-xs leading-relaxed max-w-sm mx-auto">
                                    {celebrationBadge.desc}
                                </p>
                            </div>

                            {/* Badge details */}
                            <div className="mt-6 bg-slate-950/40 p-3 rounded-xl border border-slate-900/60 text-left space-y-1 relative z-10">
                                <p className="text-[10px] text-slate-400 uppercase font-extrabold tracking-wider">Family Safety Activity Log</p>
                                <p className="text-xs text-white font-bold">🎯 Completed Courses: <span className="text-brand-secondary font-black">{completedCoursesCount}</span></p>
                                <p className="text-xs text-white font-bold">🎖️ Earned Points: <span className="text-brand-primary font-black">+{celebrationBadge.req * 50} pts Added!</span></p>
                            </div>

                            {/* Close Controls */}
                            <div className="mt-8 flex gap-3 justify-center relative z-10">
                                <Button 
                                    onClick={() => setCelebrationBadge(null)}
                                    variant="primary" 
                                    size="sm"
                                    className="w-full font-bold py-2.5 shadow-lg shadow-brand-primary/10"
                                >
                                    Fantastic, Let's Continue!
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default FamilyGamificationHub;
