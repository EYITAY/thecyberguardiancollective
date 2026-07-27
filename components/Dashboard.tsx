import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { mockCommunityPosts, mockAuthors } from '../data/mockData';
import { Tier, CommunityPost, Author, ContentItem, Course } from '../types';
import Button from './Button';
import { getResourceIcon, GraduationCapIcon } from '../constants/icons';
import useCourseProgress from '../hooks/useCourseProgress';
import useCredits from '../hooks/useCredits';
import { useAuth } from './AIAssistant';
import FamilyGamificationHub from './FamilyGamificationHub';
import DashboardLeaderboard from './DashboardLeaderboard';

const StatCard: React.FC<{ label: string, value: string | number }> = ({ label, value }) => (
    <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border text-center">
        <p className="text-3xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
    </div>
);

const ResourceLink: React.FC<{ resource: ContentItem }> = ({ resource }) => (
    <Link to={`/resources/${resource.id}`} className="block bg-slate-900/50 p-3 rounded-lg hover:bg-slate-700/50 transition-colors">
        <div className="flex items-center gap-3">
             <div className="w-8 h-8 text-brand-primary flex-shrink-0">{getResourceIcon(resource.type)}</div>
             <div>
                <p className="font-semibold text-white text-sm">{resource.title}</p>
                <p className="text-xs text-slate-400">{resource.type}</p>
             </div>
        </div>
    </Link>
);

const CreditsDisplay: React.FC<{ user: Author }> = ({ user }) => {
    const { creditsUsed, monthlyCredits, creditResetDate } = useCredits(user);
    const formattedResetDate = new Date(creditResetDate).toLocaleDateString();

    return (
        <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border">
            <h3 className="font-bold text-white mb-3">Monthly AI Credits</h3>
            <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-semibold text-slate-300">Used</span>
                <span className="text-sm font-semibold text-white">{creditsUsed} / {monthlyCredits}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2.5">
                <div className="bg-brand-primary h-2.5 rounded-full" style={{ width: `${(creditsUsed / (monthlyCredits || 1)) * 100}%` }}></div>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">Resets on {formattedResetDate}</p>
        </div>
    );
};

const GuidedTour: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [step, setStep] = useState(0);

    const steps = [
        {
            title: "🌟 Welcome to Your Dashboard!",
            description: "We are thrilled to have you in The Cyber Guardian Collective. Let's take a quick 1-minute tour to help you make the most of your portal.",
        },
        {
            title: "📚 Premium Resource Hub",
            description: "Browse curated, expert-led cybersecurity toolkits, guidelines, video briefings, and structured modules inside the 'Resources' tab to keep your family protected.",
        },
        {
            title: "🤝 Interactive Community Feed",
            description: "Connect with fellow guardians, participate in discussion threads, post polls, and share direct feedback inside the 'Community' tab.",
        },
        {
            title: "🏅 Digital Badges & Progress",
            description: "Display verified digital credentials on your public profile! Complete courses to unlock 'Family Safety Champion' and 'Cyber Security Expert' achievement badges.",
        }
    ];

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(step + 1);
        } else {
            onClose();
        }
    };

    const handlePrev = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-brand-light-bg border border-brand-primary/30 max-w-md w-full rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-fade-in-up">
                {/* Visual Accent top rail */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-purple"></div>
                
                {/* Header & Steps count */}
                <div className="flex justify-between items-center mb-4 mt-2">
                    <span className="text-xs uppercase tracking-widest text-brand-primary font-bold">Portal Walkthrough</span>
                    <span className="text-xs text-slate-400 font-medium">{step + 1} of {steps.length}</span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{steps[step].title}</h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">{steps[step].description}</p>

                {/* Progress Indicators & Navigation */}
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-800">
                    <div className="flex gap-1.5">
                        {steps.map((_, idx) => (
                            <span 
                                key={idx} 
                                className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === step ? 'bg-brand-primary w-5' : 'bg-slate-700'}`}
                            ></span>
                        ))}
                    </div>

                    <div className="flex gap-2">
                        {step > 0 && (
                            <Button variant="secondary" size="sm" onClick={handlePrev}>
                                Back
                            </Button>
                        )}
                        <Button variant="secondary" size="sm" onClick={onClose} className="text-slate-400 hover:text-white border-none">
                            Skip
                        </Button>
                        <Button variant="primary" size="sm" onClick={handleNext}>
                            {step === steps.length - 1 ? 'Finish' : 'Next'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Dashboard: React.FC<{ resources: ContentItem[]; courses: Course[] }> = ({ resources, courses }) => {
    const { currentUser: user } = useAuth();
    const { hasCertificate } = useCourseProgress();
    const [showTour, setShowTour] = useState(false);
    const [agreedToGuidelines, setAgreedToGuidelines] = useState(true);
    const [checkedRespect, setCheckedRespect] = useState(false);
    const [checkedPrivacy, setCheckedPrivacy] = useState(false);
    const [checkedFamily, setCheckedFamily] = useState(false);
    
    // Documentation reading requirement states
    const [hasClickedDocs, setHasClickedDocs] = useState(false);
    const [readingTimeRemaining, setReadingTimeRemaining] = useState(5);
    const [hasReadDocs, setHasReadDocs] = useState(false);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (hasClickedDocs && !hasReadDocs) {
            if (readingTimeRemaining > 0) {
                timer = setTimeout(() => {
                    setReadingTimeRemaining(prev => prev - 1);
                }, 1000);
            } else {
                setHasReadDocs(true);
            }
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [hasClickedDocs, readingTimeRemaining, hasReadDocs]);

    const handleDocsClick = () => {
        if (!hasClickedDocs) {
            setHasClickedDocs(true);
            setReadingTimeRemaining(5);
        }
    };
    
    useEffect(() => {
        if (user) {
            const tourTaken = localStorage.getItem(`has_taken_tour_${user._id || user.id}`);
            if (!tourTaken) {
                setShowTour(true);
            }
            
            const hasAgreed = localStorage.getItem(`agreed_to_guidelines_${user._id || user.id}`) === 'true';
            setAgreedToGuidelines(hasAgreed || !!user.agreedToGuidelines);
        }
    }, [user]);

    if (!user) {
        return null;
    }

    const handleCloseTour = () => {
        localStorage.setItem(`has_taken_tour_${user._id || user.id}`, 'true');
        setShowTour(false);
    };

    const handleRestartTour = () => {
        setShowTour(true);
    };

    const userPosts = mockCommunityPosts.filter(p => p.author.id === user.id || p.authorId === user._id);
    const userComments = mockCommunityPosts.filter(p => p.comments.some(c => c.author.id === user.id || c.author._id === user._id));
    const completedCourses = courses.filter(course => hasCertificate((course._id || course.id || '') as any));

    // Dynamic Activity Aggregator
    const userActivities = (() => {
        const list: { id: string; type: 'post' | 'comment' | 'milestone'; text: string; subtext: string; date: Date }[] = [];

        // 1. User published posts
        userPosts.forEach(post => {
            list.push({
                id: `post-${post._id || post.id}`,
                type: 'post',
                text: "You published a community post",
                subtext: `"${post.textContent.substring(0, 50)}${post.textContent.length > 50 ? '...' : ''}"`,
                date: new Date(post._creationTime || post.timestamp || Date.now())
            });
        });

        // 2. User replied comments
        userComments.forEach(post => {
            const comment = post.comments.find(c => c.author.id === user.id || c.author._id === user._id);
            if (comment) {
                list.push({
                    id: `comment-${comment.id}`,
                    type: 'comment',
                    text: `You commented on ${post.author.name || 'a member'}'s post`,
                    subtext: `"${comment.textContent.substring(0, 50)}${comment.textContent.length > 50 ? '...' : ''}"`,
                    date: new Date(comment.timestamp)
                });
            }
        });

        // 3. User course milestone certificate completions
        completedCourses.forEach(course => {
            list.push({
                id: `course-complete-${course._id || course.id}`,
                type: 'milestone',
                text: "You earned a course certificate!",
                subtext: `Completed: "${course.title}"`,
                date: new Date(course._creationTime || Date.now() - 86400000)
            });
        });

        // Sort descending
        return list.sort((a, b) => b.date.getTime() - a.date.getTime());
    })();

    const getActivityIcon = (type: 'post' | 'comment' | 'milestone') => {
        switch (type) {
            case 'post':
                return <span className="text-brand-primary text-base">📝</span>;
            case 'comment':
                return <span className="text-teal-400 text-base">💬</span>;
            case 'milestone':
                return <span className="text-brand-secondary text-base">🏆</span>;
        }
    };

    return (
        <div className="animate-fade-in-up">
            {showTour && <GuidedTour onClose={handleCloseTour} />}

            {!agreedToGuidelines && (
                <div className="fixed inset-0 z-50 bg-slate-950/98 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
                    <div className="bg-brand-light-bg border border-brand-border rounded-2xl p-6 sm:p-8 w-full max-w-2xl relative shadow-2xl my-8 animate-fade-in-up">
                        {/* Decorative background flare */}
                        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-secondary/5 rounded-full blur-3xl pointer-events-none"></div>

                        {/* Modal Header */}
                        <div className="text-center mb-6">
                            <span className="inline-block text-4xl mb-3 animate-pulse" role="img" aria-label="Shield">🛡️</span>
                            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                Become an Active Guardian
                            </h2>
                            <p className="text-xs sm:text-sm text-brand-primary font-bold uppercase tracking-widest mt-1">
                                Core Onboarding & Community Standards
                            </p>
                            <div className="h-0.5 w-16 bg-brand-primary mx-auto mt-3 rounded-full"></div>
                        </div>

                        {/* Intro Paragraph */}
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed text-center mb-6 max-w-xl mx-auto">
                            To preserve a highly constructive, privacy-first, and family-friendly environment for all households, we require all new members to read, acknowledge, and accept our community standards.
                        </p>

                        {/* Core Community Rules Cards */}
                        <div className="space-y-4 mb-6">
                            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl flex gap-3 items-start hover:border-slate-700/60 transition-colors">
                                <span className="text-xl p-1.5 bg-brand-primary/10 text-brand-primary rounded-lg flex-shrink-0">🤝</span>
                                <div>
                                    <h4 className="text-xs sm:text-sm font-extrabold text-white">1. Safe Space & Mutual Respect</h4>
                                    <p className="text-[11px] sm:text-xs text-slate-400 mt-1 leading-relaxed">
                                        We are a collective of families, parents, children, and experts of all learning speeds. Be constructive, encouraging, and supportive. Zero gatekeeping, harassment, or elitist attitudes.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl flex gap-3 items-start hover:border-slate-700/60 transition-colors">
                                <span className="text-xl p-1.5 bg-brand-primary/10 text-brand-primary rounded-lg flex-shrink-0">🔒</span>
                                <div>
                                    <h4 className="text-xs sm:text-sm font-extrabold text-white">2. Privacy First (Strict Guideline)</h4>
                                    <p className="text-[11px] sm:text-xs text-slate-400 mt-1 leading-relaxed">
                                        Never post actual active passwords, credentials, home IP addresses, exact physical coordinates, or sensitive network screenshots in the public Community Feed. Talk in general scenarios.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl flex gap-3 items-start hover:border-slate-700/60 transition-colors">
                                <span className="text-xl p-1.5 bg-brand-primary/10 text-brand-primary rounded-lg flex-shrink-0">👨‍👩‍👧</span>
                                <div>
                                    <h4 className="text-xs sm:text-sm font-extrabold text-white">3. Family-Safe & Clean Conduct</h4>
                                    <p className="text-[11px] sm:text-xs text-slate-400 mt-1 leading-relaxed">
                                        Because households review this hub together, keeping discussions and uploads safe for all ages is mandatory. Swearing, aggressive political arguments, or sharing untested scripts is prohibited.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Agreement Checklist */}
                        <div className="bg-slate-950/60 border border-brand-border/60 p-4 rounded-xl mb-6">
                            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Onboarding Action Items</h4>
                            <div className="space-y-3">
                                <label className="flex items-start gap-3 cursor-pointer group select-none">
                                    <input 
                                        type="checkbox"
                                        checked={checkedRespect}
                                        onChange={(e) => setCheckedRespect(e.target.checked)}
                                        className="mt-0.5 w-4 h-4 rounded text-brand-primary focus:ring-brand-primary border-slate-700 bg-slate-800 cursor-pointer"
                                    />
                                    <span className="text-xs text-slate-300 group-hover:text-white transition-colors">
                                        <strong>Safe Space & Respect:</strong> Commit to kindness, patience, and supporting other guardians across all learning speeds.
                                    </span>
                                </label>

                                <label className="flex items-start gap-3 cursor-pointer group select-none">
                                    <input 
                                        type="checkbox"
                                        checked={checkedPrivacy}
                                        onChange={(e) => setCheckedPrivacy(e.target.checked)}
                                        className="mt-0.5 w-4 h-4 rounded text-brand-primary focus:ring-brand-primary border-slate-700 bg-slate-800 cursor-pointer"
                                    />
                                    <span className="text-xs text-slate-300 group-hover:text-white transition-colors">
                                        <strong>Privacy First Guidelines:</strong> Promise to never post live passwords, credentials, IP addresses, or home network details.
                                    </span>
                                </label>

                                <label className="flex items-start gap-3 cursor-pointer group select-none">
                                    <input 
                                        type="checkbox"
                                        checked={checkedFamily}
                                        onChange={(e) => setCheckedFamily(e.target.checked)}
                                        className="mt-0.5 w-4 h-4 rounded text-brand-primary focus:ring-brand-primary border-slate-700 bg-slate-800 cursor-pointer"
                                    />
                                    <span className="text-xs text-slate-300 group-hover:text-white transition-colors">
                                        <strong>Family-Friendly Conduct:</strong> Agree to keep all discussions, uploads, and links clean and appropriate for all age groups.
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-t border-brand-border/60 pt-5">
                            <div className="flex flex-col gap-1.5">
                                <Link 
                                    to="/docs" 
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={handleDocsClick}
                                    className="text-xs text-brand-primary font-bold hover:underline flex items-center gap-1.5 flex-wrap"
                                >
                                    <span>📖 Read Full Documentation Page ↗</span>
                                    {hasReadDocs ? (
                                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] rounded font-semibold border border-emerald-500/30">
                                            ✓ Read & Verified
                                        </span>
                                    ) : hasClickedDocs ? (
                                        <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] rounded font-semibold animate-pulse border border-amber-500/30">
                                            ⏳ Reading ({readingTimeRemaining}s)
                                        </span>
                                    ) : (
                                        <span className="px-2 py-0.5 bg-brand-primary/20 text-brand-primary text-[10px] rounded font-semibold border border-brand-primary/30">
                                            Click to read
                                        </span>
                                    )}
                                </Link>
                                {!hasClickedDocs && (
                                    <p className="text-[10px] text-amber-400 font-medium">
                                        ⚠️ Click link above to review documentation before activating button.
                                    </p>
                                )}
                                {hasClickedDocs && !hasReadDocs && (
                                    <p className="text-[10px] text-amber-300 font-medium animate-pulse">
                                        ⏳ Spend time reading... ({readingTimeRemaining}s remaining).
                                    </p>
                                )}
                                {hasReadDocs && (
                                    <p className="text-[10px] text-emerald-400 font-medium">
                                        ✅ Documentation requirement satisfied!
                                    </p>
                                )}
                            </div>
                            
                            <button
                                disabled={!checkedRespect || !checkedPrivacy || !checkedFamily || !hasReadDocs}
                                onClick={async () => {
                                    localStorage.setItem(`agreed_to_guidelines_${user._id || user.id}`, 'true');
                                    setAgreedToGuidelines(true);
                                    try {
                                        const token = localStorage.getItem('authToken');
                                        if (token) {
                                            await fetch('/api/auth/profile', {
                                                method: 'PUT',
                                                headers: {
                                                    'Content-Type': 'application/json',
                                                    'Authorization': `Bearer ${token}`
                                                },
                                                body: JSON.stringify({ agreedToGuidelines: true })
                                            });
                                        }
                                    } catch (err) {
                                        console.error('Failed to sync agreedToGuidelines state to server:', err);
                                    }
                                }}
                                className={`w-full sm:w-auto px-6 py-2.5 rounded-lg text-xs font-black transition-all text-center flex items-center justify-center gap-2 ${
                                    checkedRespect && checkedPrivacy && checkedFamily && hasReadDocs
                                        ? 'bg-brand-primary text-slate-900 hover:bg-brand-primary/90 cursor-pointer shadow-lg shadow-brand-primary/10'
                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                                }`}
                            >
                                {checkedRespect && checkedPrivacy && checkedFamily && hasReadDocs
                                    ? '🤝 Acknowledge & Enter Dashboard'
                                    : !checkedRespect || !checkedPrivacy || !checkedFamily
                                    ? '☑️ Check all items above'
                                    : !hasClickedDocs
                                    ? '📖 Read Documentation First'
                                    : `⏳ Reading Documentation (${readingTimeRemaining}s)...`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <header className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-white">Welcome back, {(user.name || 'Guardian').split(' ')[0]}!</h1>
                    <p className="text-slate-400 mt-1">Here's your personalized security dashboard.</p>
                </div>
                <button 
                    onClick={handleRestartTour} 
                    className="self-start md:self-auto px-4 py-2 bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary font-semibold text-xs rounded-full border border-brand-primary/20 transition-all duration-200"
                >
                    🗺️ Show Guided Tour
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <main className="lg:col-span-2 space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <StatCard label="Posts Created" value={userPosts.length} />
                        <StatCard label="Comments Made" value={userComments.length} />
                        <StatCard label="Total Members" value={Object.keys(mockAuthors).length} />
                        <StatCard label="Total Resources" value={resources.length} />
                    </div>

                    {/* Family Gamification Hub */}
                    <FamilyGamificationHub completedCoursesCount={completedCourses.length} courses={courses} />

                    {/* My Recent Activity timeline panel */}
                    <div className="bg-brand-light-bg p-6 rounded-lg border border-brand-border">
                        <h3 className="font-bold text-white mb-4 flex items-center gap-2 text-lg">
                            <span>⏱️ Recent Activity</span>
                        </h3>
                        <div className="space-y-4">
                            {userActivities.length > 0 ? (
                                userActivities.slice(0, 4).map(act => (
                                    <div key={act.id} className="bg-slate-900/40 p-3.5 rounded-lg border border-slate-800/50 flex items-start gap-4 transition-all duration-200 hover:border-slate-700">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                                            {getActivityIcon(act.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-slate-200 text-sm font-bold">{act.text}</p>
                                            <p className="text-slate-400 text-xs mt-1 italic truncate">{act.subtext}</p>
                                            <p className="text-[10px] text-slate-500 mt-2">
                                                {act.date.toLocaleDateString()} at {act.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 bg-slate-900/20 rounded-lg border border-dashed border-slate-800">
                                    <p className="text-slate-400 text-sm">No recent interactions yet. Ask a question, reply in the feed, or finish a course module to start building your timeline!</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* My Certificates */}
                    <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border">
                        <h3 className="font-bold text-white mb-4">My Certificates</h3>
                        {completedCourses.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {completedCourses.map(course => (
                                    <div key={course.id} className="bg-slate-900/50 p-4 rounded-lg flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <GraduationCapIcon className="w-8 h-8 text-brand-primary flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold text-white">{course.title}</p>
                                                <p className="text-xs text-slate-400">Course Completed</p>
                                            </div>
                                        </div>
                                        <Button as={Link} to={`/courses/${course.id}/certificate`} variant="secondary" size="sm">
                                            View
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm">You haven't earned any certificates yet. Complete a course to see it here!</p>
                        )}
                    </div>
                </main>

                {/* Sidebar */}
                <aside className="lg:col-span-1 space-y-6">
                    {/* Community Leaderboard */}
                    <DashboardLeaderboard 
                        user={user} 
                        completedCoursesCount={completedCourses.length} 
                        userPostsCount={userPosts.length} 
                        userCommentsCount={userComments.length} 
                    />

                    {/* Subscription Status */}
                    <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border">
                        <h3 className="font-bold text-white mb-3">Subscription Status</h3>
                        <div className="bg-teal-500/10 border border-teal-500/30 text-center p-3 rounded-md mb-4">
                            <p className="font-bold text-brand-primary">{user.tier} Member</p>
                        </div>
                        <Button as={Link} to="/settings" variant="secondary" className="w-full">
                            Manage Subscription
                        </Button>
                    </div>

                    {/* Digital Badge System Overview */}
                    <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border">
                        <h3 className="font-bold text-white mb-3">Earned Badges</h3>
                        <div className="space-y-3">
                            {completedCourses.length === 0 ? (
                                <div className="text-center p-4 bg-slate-900/30 rounded-lg border border-slate-800">
                                    <p className="text-slate-400 text-xs leading-relaxed">No badges earned yet. Complete your first course to earn the <strong>Family Shield Defender</strong> badge!</p>
                                    <Button as={Link} to="/resources" size="sm" variant="secondary" className="mt-3 w-full">
                                        Start a Course
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg border border-brand-secondary/20">
                                    <div className="text-3xl p-2 bg-brand-secondary/10 rounded-lg text-brand-secondary">
                                        {completedCourses.length >= 2 ? '👪' : '🛡️'}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-white">
                                            {completedCourses.length >= 2 ? 'Family Cyber Guardian' : 'Family Shield Defender'}
                                        </p>
                                        <p className="text-[10px] text-brand-secondary uppercase tracking-wider font-semibold">Verified Profile Badge</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Member Spotlight Component */}
                    <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-2xl pointer-events-none"></div>
                        <h3 className="font-bold text-white mb-3">🌟 Member Spotlight</h3>
                        <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                            <div className="flex items-center gap-3 mb-3">
                                <img src="https://i.pravatar.cc/150?u=user2" alt="Ben Carter" className="w-10 h-10 rounded-full ring-2 ring-brand-primary" />
                                <div className="min-w-0">
                                    <Link to="/profile/user-2" className="font-bold text-white text-sm hover:text-brand-primary hover:underline block truncate">
                                        Ben Carter
                                    </Link>
                                    <span className="px-2 py-0.5 text-[9px] font-semibold rounded-full bg-slate-800 text-slate-300">
                                        🛡️ Shield Defender
                                    </span>
                                </div>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                "Ben is a father of two tech-savvy teenagers. He recently completed the 'Family Digital Safety Guide' course and has been sharing excellent router configuration advice in the Feed."
                            </p>
                            <Link to="/profile/user-2" className="text-xs text-brand-primary font-semibold hover:underline block mt-3">
                                View Profile &rarr;
                            </Link>
                        </div>
                    </div>
                    
                    {/* AI Credits */}
                    {user.tier === Tier.ANNUAL && <CreditsDisplay user={user} />}

                     {/* Quick Access */}
                    <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border">
                        <h3 className="font-bold text-white mb-4">Quick Access</h3>
                        <div className="space-y-2">
                           {resources[0] && <ResourceLink resource={resources[0]} />}
                           {resources[2] && <ResourceLink resource={resources[2]} />}
                           {resources[3] && <ResourceLink resource={resources[3]} />}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Dashboard;
