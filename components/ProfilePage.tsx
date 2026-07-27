import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { mockAuthors, mockCommunityPosts } from '../data/mockData';
import { Author, CommunityPost, Course } from '../types';
import Button from './Button';
import { PaperAirplaneIcon } from '../constants/icons';
import { useAuth } from './AIAssistant';
import useCourseProgress from '../hooks/useCourseProgress';

// A simplified PostCard for the profile view
const ProfilePostCard: React.FC<{ post: CommunityPost }> = ({ post }) => (
    <div className="bg-brand-light-bg border border-brand-border rounded-lg p-4">
        <p className="text-slate-300 text-sm mb-2 truncate">{post.textContent}</p>
        <div className="text-xs text-slate-500 mb-2">
            {new Date(post.timestamp).toLocaleDateString()}
        </div>
        <Link to={`/community`} className="text-xs font-semibold text-brand-primary hover:underline">
            View post in feed &rarr;
        </Link>
    </div>
);

interface ProfilePageProps {
    courses?: Course[];
}

const ProfilePage: React.FC<ProfilePageProps> = ({ courses = [] }) => {
    const { userId } = useParams<{ userId: string }>();
    const { currentUser } = useAuth();
    const { hasCertificate } = useCourseProgress();
    const user = mockAuthors[userId!];
    
    // In a real app, you'd fetch posts, but here we filter the shared mock data.
    const userPosts = mockCommunityPosts.filter(post => post.author.id === userId)
        .sort((a, b) => b.timestamp - a.timestamp);

    if (!user) {
        return (
            <div className="text-center py-20 animate-fade-in-up">
                <h1 className="text-3xl font-bold text-white mb-4">User Not Found</h1>
                <p className="text-slate-400">The profile you are looking for does not exist.</p>
                <Link to="/community" className="mt-6 inline-block px-5 py-2 text-sm font-semibold text-brand-navy bg-brand-primary rounded-md hover:bg-teal-400 transition-colors">
                    Back to Community
                </Link>
            </div>
        );
    }

    const isOwnProfile = currentUser && (currentUser.id === userId || currentUser._id === userId);

    // Calculate completed courses count for this user
    const completedCoursesCount = courses.filter(course => 
        hasCertificate(course._id || course.id || '', user._id || user.id || '')
    ).length;

    const badges = [
        {
            name: 'Family Shield Defender',
            description: 'Earned by completing at least 1 digital safety course to protect loved ones online.',
            icon: '🛡️',
            colorClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
            earned: completedCoursesCount >= 1
        },
        {
            name: 'Family Cyber Guardian',
            description: 'Earned by completing 2 or more premium courses, mastering total household security to keep all generations safe.',
            icon: '👪',
            colorClass: 'bg-amber-500/10 text-brand-secondary border-brand-secondary/30',
            earned: completedCoursesCount >= 2
        },
        {
            name: 'Family Digital Safety Pioneer',
            description: 'Earned by completing 5 or more digital safety courses, pioneering proactive online habits for your home.',
            icon: '🚀',
            colorClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
            earned: completedCoursesCount >= 5
        },
        {
            name: 'Family Privacy Protector',
            description: 'Earned by completing 10 or more digital safety courses, achieving full privacy control and protection across all home networks.',
            icon: '👑',
            colorClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
            earned: completedCoursesCount >= 10
        }
    ];

    return (
        <div className="max-w-4xl mx-auto animate-fade-in-up">
            <header className="bg-brand-light-bg border border-brand-border rounded-lg p-6 mb-8 flex flex-col sm:flex-row items-center gap-6">
                <img src={user.avatarUrl} alt={user.name} className="w-24 h-24 rounded-full ring-4 ring-brand-primary animate-pulse" />
                <div className="flex-grow text-center sm:text-left">
                    <h1 className="text-3xl font-extrabold text-white">{user.name}</h1>
                    <div className="flex items-center justify-center sm:justify-start gap-3 mt-2">
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-brand-primary/20 text-brand-primary">{user.tier}</span>
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-700 text-slate-300">{user.role}</span>
                        {completedCoursesCount > 0 && (
                            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500/20 text-brand-secondary border border-brand-secondary/30">
                                {completedCoursesCount >= 10 ? '👑 Privacy Protector' : completedCoursesCount >= 5 ? '🚀 Safety Pioneer' : completedCoursesCount >= 2 ? '🏆 Cyber Guardian' : '🛡️ Shield Defender'}
                            </span>
                        )}
                    </div>
                </div>
                {isOwnProfile ? (
                    <Button as={Link} to="/#pricing" variant="primary" className="w-full sm:w-auto">
                        View Plan
                    </Button>
                ) : (
                    <Button variant="secondary" className="w-full sm:w-auto">
                        <PaperAirplaneIcon className="w-5 h-5 mr-2" />
                        Send Message
                    </Button>
                )}
            </header>
            
            {/* Digital Badges Section */}
            <section className="mb-10 bg-brand-light-bg border border-brand-border rounded-lg p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span>✨ Achievement Badges</span>
                    <span className="text-xs font-normal text-slate-400">({completedCoursesCount} course{completedCoursesCount === 1 ? '' : 's'} completed)</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {badges.map((badge, idx) => (
                        <div 
                            key={idx} 
                            className={`p-4 rounded-xl border flex items-start gap-4 transition-all duration-300 ${
                                badge.earned 
                                    ? `${badge.colorClass} shadow-lg shadow-black/20` 
                                    : 'bg-slate-900/20 border-slate-800 text-slate-500 opacity-60'
                            }`}
                        >
                            <div className="text-3xl p-3 bg-slate-800/50 rounded-xl flex-shrink-0">
                                {badge.earned ? badge.icon : '🔒'}
                            </div>
                            <div>
                                <h3 className={`font-bold text-base ${badge.earned ? 'text-white' : 'text-slate-500'}`}>{badge.name}</h3>
                                <p className="text-xs mt-1 leading-relaxed text-slate-400">{badge.description}</p>
                                <p className="text-[10px] uppercase tracking-wider font-semibold mt-3 flex items-center gap-1.5">
                                    {badge.earned ? (
                                        <>
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                            <span className="text-emerald-400">Earned & Verified</span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                                            <span className="text-slate-500">Locked</span>
                                        </>
                                    )}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <h2 className="text-2xl font-bold text-white mb-4">{user.name.split(' ')[0]}'s Posts</h2>
                {userPosts.length > 0 ? (
                    <div className="space-y-4">
                        {userPosts.map(post => <ProfilePostCard key={post.id} post={post} />)}
                    </div>
                ) : (
                    <div className="text-center bg-brand-light-bg border border-brand-border rounded-lg p-8">
                        <p className="text-slate-400">{user.name} hasn't made any posts yet.</p>
                    </div>
                )}
            </section>
        </div>
    );
};

export default ProfilePage;
