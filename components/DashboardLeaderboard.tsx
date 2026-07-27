import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Author } from '../types';
import { mockAuthors } from '../data/mockData';

interface DashboardLeaderboardProps {
    user: Author;
    completedCoursesCount: number;
    userPostsCount: number;
    userCommentsCount: number;
}

interface LeaderboardUser {
    id: string;
    name: string;
    avatarUrl: string;
    points: number;
    isCurrentUser: boolean;
    badgeCount: number;
    completedQuiz: boolean;
}

const DashboardLeaderboard: React.FC<DashboardLeaderboardProps> = ({
    user,
    completedCoursesCount,
    userPostsCount,
    userCommentsCount
}) => {
    const [showRulesInfo, setShowRulesInfo] = useState(false);
    
    // Real-time state read from localStorage for current user
    const [routerChecked, setRouterChecked] = useState(0);
    const [mediaChecked, setMediaChecked] = useState(0);
    const [passwordChecked, setPasswordChecked] = useState(0);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [streakCount, setStreakCount] = useState(3);

    // Sync localStorage values periodically or on mount
    useEffect(() => {
        try {
            const savedRouter = localStorage.getItem('family_router_checklist');
            if (savedRouter && savedRouter !== 'undefined' && savedRouter !== 'null') {
                try {
                    const parsed = JSON.parse(savedRouter);
                    if (parsed && typeof parsed === 'object') {
                        setRouterChecked(Object.values(parsed).filter(Boolean).length);
                    }
                } catch (e) {}
            }

            const savedMedia = localStorage.getItem('family_media_checklist');
            if (savedMedia && savedMedia !== 'undefined' && savedMedia !== 'null') {
                try {
                    const parsed = JSON.parse(savedMedia);
                    if (parsed && typeof parsed === 'object') {
                        setMediaChecked(Object.values(parsed).filter(Boolean).length);
                    }
                } catch (e) {}
            }

            const savedPasswords = localStorage.getItem('family_password_checklist');
            if (savedPasswords && savedPasswords !== 'undefined' && savedPasswords !== 'null') {
                try {
                    const parsed = JSON.parse(savedPasswords);
                    if (parsed && typeof parsed === 'object') {
                        setPasswordChecked(Object.values(parsed).filter(Boolean).length);
                    }
                } catch (e) {}
            }

            const savedQuiz = localStorage.getItem('family_quiz_completed');
            setQuizCompleted(savedQuiz === 'true' || !!user.quizCompleted);

            const savedStreak = localStorage.getItem('family_safety_streak_v1');
            if (savedStreak && savedStreak !== 'undefined') {
                const parsedStreak = parseInt(savedStreak, 10);
                if (!isNaN(parsedStreak)) {
                    setStreakCount(parsedStreak);
                }
            } else if (user.streakCount !== undefined) {
                setStreakCount(user.streakCount);
            }
        } catch (e) {
            console.error('Leaderboard local storage load error:', e);
        }
    }, [user, completedCoursesCount, userPostsCount, userCommentsCount]);

    // Compute live score for the current user
    const currentUserPoints = useMemo(() => {
        const baseScore = 120; // Welcome base
        const coursePoints = completedCoursesCount * 50; // 50 pts per course
        const checklistPoints = (routerChecked + mediaChecked + passwordChecked) * 10; // 10 pts per checked safety item
        const quizPoints = quizCompleted ? 30 : 0; // 30 pts for scenario quiz
        const streakPoints = streakCount * 10; // 10 pts per streak level
        const communityPoints = (userPostsCount * 15) + (userCommentsCount * 5); // 15 pts/post, 5 pts/comment
        
        return baseScore + coursePoints + checklistPoints + quizPoints + streakPoints + communityPoints;
    }, [completedCoursesCount, routerChecked, mediaChecked, passwordChecked, quizCompleted, streakCount, userPostsCount, userCommentsCount]);

    // Create sorted board
    const sortedLeaderboard = useMemo<LeaderboardUser[]>(() => {
        // Generate static scores for other mock authors
        const board: LeaderboardUser[] = [
            {
                id: 'user-2', // Ben Carter
                name: 'Ben Carter',
                avatarUrl: 'https://i.pravatar.cc/150?u=user2',
                points: 440,
                isCurrentUser: false,
                badgeCount: 2,
                completedQuiz: true,
            },
            {
                id: 'user-5', // Maria Garcia
                name: 'Maria Garcia',
                avatarUrl: 'https://i.pravatar.cc/150?u=user5',
                points: 395,
                isCurrentUser: false,
                badgeCount: 2,
                completedQuiz: true,
            },
            {
                id: 'user-1', // Elena Rodriguez
                name: 'Elena Rodriguez',
                avatarUrl: 'https://i.pravatar.cc/150?u=user1',
                points: 350,
                isCurrentUser: false,
                badgeCount: 1,
                completedQuiz: false,
            },
            {
                id: 'user-4', // David Lee
                name: 'David Lee',
                avatarUrl: 'https://i.pravatar.cc/150?u=user4',
                points: 280,
                isCurrentUser: false,
                badgeCount: 1,
                completedQuiz: false,
            },
            {
                id: 'user-3', // Aisha Khan
                name: 'Aisha Khan',
                avatarUrl: 'https://i.pravatar.cc/150?u=user3',
                points: 210,
                isCurrentUser: false,
                badgeCount: 0,
                completedQuiz: false,
            },
            {
                id: 'user-6', // Kenji Tanaka
                name: 'Kenji Tanaka',
                avatarUrl: 'https://i.pravatar.cc/150?u=user6',
                points: 150,
                isCurrentUser: false,
                badgeCount: 0,
                completedQuiz: false,
            }
        ];

        // Add current user
        board.push({
            id: user.id || user._id || 'current-user',
            name: `${user.name || 'Guardian'} (You)`,
            avatarUrl: user.avatarUrl || 'https://i.pravatar.cc/150?u=default',
            points: currentUserPoints,
            isCurrentUser: true,
            badgeCount: completedCoursesCount,
            completedQuiz: quizCompleted,
        });

        // Sort descending by points
        return board.sort((a, b) => b.points - a.points);
    }, [user, currentUserPoints, completedCoursesCount, quizCompleted]);

    const rankMedals: Record<number, string> = {
        1: '🥇',
        2: '🥈',
        3: '🥉'
    };

    return (
        <div className="bg-brand-light-bg p-5 rounded-xl border border-brand-border relative overflow-hidden" id="family-leaderboard-widget">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-2xl pointer-events-none"></div>
            
            {/* Header */}
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                    <span className="text-xl">🏆</span>
                    <span>Family Safety Leaderboard</span>
                </h3>
                <button
                    onClick={() => setShowRulesInfo(!showRulesInfo)}
                    className="w-5 h-5 text-[11px] font-extrabold flex items-center justify-center rounded-full bg-slate-800 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary/10 transition-colors"
                    title="How to earn points"
                >
                    ?
                </button>
            </div>

            {/* Rules Info Dropdown */}
            {showRulesInfo && (
                <div className="bg-slate-950/80 border border-brand-primary/20 p-3 rounded-lg text-[11px] text-slate-300 leading-relaxed mb-4 space-y-1.5 animate-fade-in">
                    <p className="font-bold text-brand-primary">🎯 How points are accumulated:</p>
                    <ul className="list-disc pl-3.5 space-y-1">
                        <li><strong>Base Entry Score</strong>: +120 points</li>
                        <li><strong>Complete a Course</strong>: +50 points</li>
                        <li><strong>Scenario Quiz Complete</strong>: +30 points</li>
                        <li><strong>Checklist Audit Items</strong>: +10 points each</li>
                        <li><strong>Active Safety Streak</strong>: +10 points per week</li>
                        <li><strong>Community Feed Post</strong>: +15 points</li>
                        <li><strong>Community Reply/Comment</strong>: +5 points</li>
                    </ul>
                    <p className="text-[10px] text-slate-400 italic">Build your Household Security Index to climb rankings!</p>
                </div>
            )}

            {/* Leaderboard entries */}
            <div className="space-y-2.5">
                {sortedLeaderboard.map((member, idx) => {
                    const rank = idx + 1;
                    return (
                        <div
                            key={member.id}
                            className={`flex items-center justify-between p-2.5 rounded-lg border transition-all duration-300 ${
                                member.isCurrentUser
                                    ? 'bg-brand-primary/15 border-brand-primary shadow-md shadow-brand-primary/5 animate-pulse-subtle'
                                    : 'bg-slate-900/40 border-slate-800/60 hover:border-slate-700/60'
                            }`}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {/* Rank/Medal */}
                                <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center font-bold text-xs text-slate-400">
                                    {rankMedals[rank] || rank}
                                </div>

                                {/* Avatar */}
                                <div className="relative flex-shrink-0">
                                    <img
                                        src={member.avatarUrl}
                                        alt={member.name}
                                        className={`w-9 h-9 rounded-full object-cover border ${
                                            member.isCurrentUser ? 'border-brand-primary' : 'border-slate-700'
                                        }`}
                                    />
                                    {member.completedQuiz && (
                                        <span className="absolute -bottom-1 -right-1 text-xs bg-brand-navy p-0.5 rounded-full" title="Certified Household">
                                            🎓
                                        </span>
                                    )}
                                </div>

                                {/* Name & Badges */}
                                <div className="min-w-0">
                                    <p className={`text-xs font-bold truncate ${member.isCurrentUser ? 'text-brand-primary' : 'text-slate-200'}`}>
                                        {member.name}
                                    </p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="text-[9px] text-slate-400 uppercase tracking-wider">
                                            {member.badgeCount > 0 ? `🏅 ${member.badgeCount} ${member.badgeCount === 1 ? 'Badge' : 'Badges'}` : '🛡️ Standard Guardian'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Points Display */}
                            <div className="text-right flex-shrink-0 pl-2">
                                <span className="text-sm font-black text-white">{member.points}</span>
                                <span className="text-[10px] text-slate-400 block tracking-tighter uppercase font-semibold">pts</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DashboardLeaderboard;
