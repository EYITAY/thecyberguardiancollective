import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CommunityPost, Comment, Author, Poll, AnnouncementData, UpcomingEvent, Tier, Id } from '../types';
import { mockCommunityPosts, mockAuthors, mockAnnouncements, mockUpcomingEvents } from '../data/mockData';
import CreatePost from './CreatePost';
import ConfirmationDialog from './ConfirmationDialog';
import Leaderboard from './Leaderboard';
import { MegaphoneIcon, XIcon, CalendarIcon, GoogleIcon, AppleIcon, DownloadIcon, FlagIcon } from '../constants/icons';
import { useAuth } from './AIAssistant';


// Utility to format time since post
const timeSince = (date: number) => {
    const seconds = Math.floor((Date.now() - date) / 1000);

    if (seconds < 5) {
        return "Just now";
    }

    let interval = seconds / 31536000; // 365 days
    if (interval > 1) {
        const years = Math.floor(interval);
        return `${years} year${years === 1 ? '' : 's'} ago`;
    }
    interval = seconds / 2592000; // 30 days
    if (interval > 1) {
        const months = Math.floor(interval);
        return `${months} month${months === 1 ? '' : 's'} ago`;
    }
    interval = seconds / 86400; // 24 hours
    if (interval > 1) {
        const days = Math.floor(interval);
        return `${days} day${days === 1 ? '' : 's'} ago`;
    }
    interval = seconds / 3600; // 60 minutes
    if (interval > 1) {
        const hours = Math.floor(interval);
        return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    }
    interval = seconds / 60; // 60 seconds
    if (interval > 1) {
        const minutes = Math.floor(interval);
        return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    }
    
    const remainingSeconds = Math.floor(seconds);
    return `${remainingSeconds} second${remainingSeconds === 1 ? '' : 's'} ago`;
};

// Helper to parse YouTube URLs and create an embeddable URL
const getYouTubeEmbedUrl = (url: string): string | null => {
    let videoId = null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname.includes('youtube.com')) {
            videoId = urlObj.searchParams.get('v');
        } else if (urlObj.hostname.includes('youtu.be')) {
            videoId = urlObj.pathname.slice(1);
        }
    } catch (e) {
        // Fallback for non-URL strings or different formats
        const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
        const match = url.match(youtubeRegex);
        if (match && match[1]) {
            videoId = match[1];
        }
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
};

// Helper function to format dates for calendar links (YYYYMMDDTHHMMSSZ)
const formatCalendarDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

const generateGoogleCalendarLink = (event: UpcomingEvent) => {
    const startTime = new Date(event.date);
    const endTime = new Date(startTime.getTime() + event.durationMinutes * 60000);
    
    const url = new URL('https://www.google.com/calendar/render');
    url.searchParams.append('action', 'TEMPLATE');
    url.searchParams.append('text', event.title);
    url.searchParams.append('dates', `${formatCalendarDate(startTime)}/${formatCalendarDate(endTime)}`);
    url.searchParams.append('details', event.description);
    return url.toString();
};

const generateICalLink = (event: UpcomingEvent) => {
    const startTime = new Date(event.date);
    const endTime = new Date(startTime.getTime() + event.durationMinutes * 60000);

    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `UID:${event.title.replace(/\s/g, "")}-${startTime.getTime()}@cyberguardiancollective.app`,
        `DTSTAMP:${formatCalendarDate(new Date())}`,
        `DTSTART:${formatCalendarDate(startTime)}`,
        `DTEND:${formatCalendarDate(endTime)}`,
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${event.description}`,
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\n');

    return `data:text/calendar;charset=utf8,${encodeURIComponent(icsContent)}`;
};

const LoginPrompt: React.FC = () => (
    <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center bg-brand-light-bg p-8 rounded-lg border border-brand-border">
            <h2 className="text-2xl font-bold text-white mb-2">Join the Conversation</h2>
            <p className="text-slate-400 mb-4">Sign in to view the community feed, post, and connect with other members.</p>
            {/* The HeaderAuth component will handle the actual sign-in modal */}
        </div>
    </div>
);

const ReactionButton: React.FC<{
  emoji: string;
  reactors: Id<'users'>[];
  currentUser: Author;
  onToggle: () => void;
}> = ({ emoji, reactors, currentUser, onToggle }) => {
    const hasReacted = reactors.some(id => id === currentUser._id);
    return (
        <button
            onClick={onToggle}
            className={`px-2.5 py-1 rounded-full text-sm flex items-center gap-1 transition-colors ${
                hasReacted ? 'bg-brand-primary/20 text-brand-primary' : 'bg-slate-700 hover:bg-slate-600'
            }`}
        >
            <span>{emoji}</span>
            <span className={hasReacted ? 'font-semibold' : ''}>{reactors.length}</span>
        </button>
    );
};

const PollDisplay: React.FC<{
    poll: Poll;
    postId: Id<'posts'>;
    currentUser: Author;
    handleVote: (postId: Id<'posts'>, optionId: string) => void;
}> = ({ poll, postId, currentUser, handleVote }) => {
    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.voterIds.length, 0);
    const userVote = poll.options.find(opt => opt.voterIds.includes(currentUser._id));

    return (
        <div className="mt-4 space-y-2">
            <h4 className="font-semibold text-white">{poll.question}</h4>
            {poll.options.map(option => {
                const percentage = totalVotes > 0 ? (option.voterIds.length / totalVotes) * 100 : 0;
                return (
                    <div key={option.id} className="relative">
                        <button
                            onClick={() => !userVote && handleVote(postId, option.id)}
                            disabled={!!userVote}
                            className="w-full text-left p-2.5 pr-12 rounded-md border border-brand-border bg-slate-700/50 hover:bg-slate-700 disabled:cursor-not-allowed"
                        >
                            <div
                                className="absolute top-0 left-0 h-full bg-brand-primary/20 rounded-md transition-all"
                                style={{ width: userVote ? `${percentage}%` : '0%' }}
                            ></div>
                            <span className="relative z-10 text-white font-medium">{option.text}</span>
                        </button>
                        {userVote && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white font-bold z-10">{percentage.toFixed(0)}%</span>}
                    </div>
                );
            })}
        </div>
    );
};

const CommentDisplay: React.FC<{
    comment: Comment;
    currentUser: Author;
    postId: Id<'posts'>;
    handleDeleteComment: (postId: Id<'posts'>, commentId: string) => void;
}> = ({ comment, currentUser, postId, handleDeleteComment }) => (
    <div className="flex items-start gap-3">
        <Link to={`/profile/${comment.author._id}`}>
            <img src={comment.author.avatarUrl} alt={comment.author.name} className="w-9 h-9 rounded-full" />
        </Link>
        <div className="flex-1 bg-slate-700/50 p-2.5 rounded-lg">
            <div className="flex justify-between items-baseline">
                <Link to={`/profile/${comment.author._id}`} className="font-semibold text-white text-sm hover:underline">{comment.author.name}</Link>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{timeSince(comment.timestamp)}</span>
                    {currentUser._id === comment.author._id && (
                        <button onClick={() => handleDeleteComment(postId, comment.id)} className="text-slate-500 hover:text-red-400">
                            <XIcon className="w-3 h-3" />
                        </button>
                    )}
                </div>
            </div>
            <p className="text-slate-300 text-sm mt-1">{comment.textContent}</p>
        </div>
    </div>
);


const Post: React.FC<{
  post: CommunityPost;
  currentUser: Author;
  handleVote: (postId: Id<'posts'>, optionId: string) => void;
  handleToggleReaction: (postId: Id<'posts'>, emoji: string) => void;
  handleDeletePost: (postId: Id<'posts'>) => void;
  handleReportPost: (postId: Id<'posts'>) => void;
  handleAddComment: (postId: Id<'posts'>, textContent: string) => void;
  handleUpdatePostText: (postId: Id<'posts'>, newText: string) => void;
  handleDeleteComment: (postId: Id<'posts'>, commentId: string) => void;
}> = ({ 
    post, currentUser, handleVote, handleToggleReaction, handleDeletePost, 
    handleReportPost, handleAddComment, handleUpdatePostText, handleDeleteComment 
}) => {
    const [showComments, setShowComments] = useState(false);
    const [newComment, setNewComment] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState(post.textContent);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const embedUrl = post.videoUrl ? getYouTubeEmbedUrl(post.videoUrl) : null;
    const allReactions = ['👍', '❤️', '💡', '🤔'];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNewCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            handleAddComment(post._id, newComment.trim());
            setNewComment('');
        }
    };

    const handleStartEdit = () => {
        setIsEditing(true);
        setEditedText(post.textContent);
        setDropdownOpen(false);
    };

    const handleSaveEdit = () => {
        handleUpdatePostText(post._id, editedText);
        setIsEditing(false);
    };

    return (
        <motion.div layout className="bg-brand-light-bg border border-brand-border rounded-lg p-4">
            <header className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <Link to={`/profile/${post.author._id}`}>
                        <img src={post.author.avatarUrl} alt={post.author.name} className="w-11 h-11 rounded-full" />
                    </Link>
                    <div>
                        <Link to={`/profile/${post.author._id}`} className="font-bold text-white hover:underline">{post.author.name}</Link>
                        <p className="text-xs text-slate-400">{timeSince(post._creationTime)}</p>
                    </div>
                </div>
                <div className="relative" ref={dropdownRef}>
                    <button onClick={() => setDropdownOpen(!dropdownOpen)} className="text-slate-400 hover:text-white p-1">...</button>
                    <AnimatePresence>
                        {dropdownOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                                className="absolute right-0 top-full mt-1 w-40 bg-slate-700 border border-slate-600 rounded-md shadow-lg z-20"
                            >
                                {post.author._id === currentUser._id ? (
                                    <>
                                        {currentUser.tier !== Tier.UNSUBSCRIBED && !post.poll && (
                                            <button onClick={handleStartEdit} className="block w-full text-left px-3 py-1.5 text-sm hover:bg-slate-600">Edit Post</button>
                                        )}
                                        <button onClick={() => handleDeletePost(post._id)} className="block w-full text-left px-3 py-1.5 text-sm text-red-400 hover:bg-slate-600">Delete Post</button>
                                    </>
                                ) : (
                                    <button onClick={() => handleReportPost(post._id)} className="block w-full text-left px-3 py-1.5 text-sm hover:bg-slate-600">Report Post</button>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </header>
            <div className="mt-3">
                {isEditing ? (
                    <div>
                        <textarea
                            value={editedText}
                            onChange={(e) => setEditedText(e.target.value)}
                            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white"
                            rows={4}
                        />
                        <div className="flex justify-end gap-2 mt-2">
                            <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500">Cancel</button>
                            <button onClick={handleSaveEdit} className="px-3 py-1 text-xs font-semibold rounded-md bg-brand-primary text-brand-navy hover:bg-teal-400">Save</button>
                        </div>
                    </div>
                ) : (
                    <p className="text-slate-300 whitespace-pre-wrap">{post.textContent}</p>
                )}
                {(post.imageUrl || post.imageBase64) && !isEditing && <img src={post.imageUrl || post.imageBase64} alt="Post content" className="mt-4 rounded-lg max-h-96 w-full object-cover" />}
                {(embedUrl || post.videoBase64) && !isEditing && (
                    <div className="mt-4 aspect-video">
                        {embedUrl ?
                            <iframe src={embedUrl} title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full rounded-lg"></iframe>
                            : <video src={post.videoBase64} controls className="w-full h-full rounded-lg bg-black"></video>
                        }
                    </div>
                )}
                {post.poll && !isEditing && <PollDisplay poll={post.poll} postId={post._id} currentUser={currentUser} handleVote={handleVote} />}
            </div>
            <footer className="mt-4 pt-3 border-t border-brand-border">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        {allReactions.map(emoji => (
                            <ReactionButton
                                key={emoji}
                                emoji={emoji}
                                reactors={post.reactions[emoji] || []}
                                currentUser={currentUser}
                                onToggle={() => handleToggleReaction(post._id, emoji)}
                            />
                        ))}
                    </div>
                    <button onClick={() => setShowComments(!showComments)} className="text-sm text-slate-400 hover:underline">
                        {post.comments.length} Comment{post.comments.length !== 1 && 's'}
                    </button>
                </div>
                <AnimatePresence>
                    {showComments && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 space-y-3 overflow-hidden"
                        >
                            {post.comments.map(comment => (
                                <CommentDisplay key={comment.id} comment={comment} currentUser={currentUser} postId={post._id} handleDeleteComment={handleDeleteComment} />
                            ))}
                            <form onSubmit={handleNewCommentSubmit} className="flex items-start gap-3 pt-2">
                                <img src={currentUser.avatarUrl} alt="Your avatar" className="w-9 h-9 rounded-full" />
                                <textarea
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Write a comment..."
                                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg p-2 text-sm text-white resize-none"
                                    rows={1}
                                />
                                <button type="submit" disabled={!newComment.trim()} className="px-3 py-1.5 text-sm font-semibold rounded-md bg-brand-primary text-brand-navy disabled:opacity-50">Post</button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </footer>
        </motion.div>
    );
};


const Announcement: React.FC<{
  announcement: AnnouncementData;
  onDismiss: (id: Id<'announcements'>) => void;
}> = ({ announcement, onDismiss }) => (
    <div className="bg-brand-primary/10 border border-brand-primary/20 p-4 rounded-lg flex items-start gap-4">
        <div className="text-brand-primary flex-shrink-0 mt-1">
            <MegaphoneIcon className="w-6 h-6" />
        </div>
        <div className="flex-grow">
            <h4 className="font-bold text-white">{announcement.title}</h4>
            <p className="text-sm text-slate-300 mt-1">{announcement.message}</p>
            {announcement.linkUrl && (
                <Link to={announcement.linkUrl} className="text-sm font-semibold text-brand-primary hover:underline mt-2 inline-block">
                    {announcement.linkText || 'Learn More'} &rarr;
                </Link>
            )}
        </div>
        <button onClick={() => onDismiss(announcement._id)} className="text-slate-400 hover:text-white">
            <XIcon className="w-5 h-5" />
        </button>
    </div>
);


const UpcomingEvents: React.FC<{
    events: UpcomingEvent[];
}> = ({ events }) => (
    <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border">
        <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-brand-primary" />
            Upcoming Events
        </h3>
        <ul className="space-y-4">
            {events.map(event => (
                <li key={event.title}>
                    <p className="font-semibold text-white">{event.title}</p>
                    <p className="text-sm text-slate-400">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs">
                        <a href={generateGoogleCalendarLink(event)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded">
                            <GoogleIcon className="w-4 h-4" /> Google
                        </a>
                        <a href={generateICalLink(event)} download={`${event.title}.ics`} className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded">
                            <DownloadIcon className="w-4 h-4" /> iCal
                        </a>
                    </div>
                </li>
            ))}
        </ul>
    </div>
);

const CommunityFeed: React.FC = () => {
    const { currentUser, isAuthenticated } = useAuth();
    const [posts, setPosts] = useState<CommunityPost[]>([]);
    const [announcements, setAnnouncements] = useState<AnnouncementData[]>([]);
    const [dismissedAnnouncements, setDismissedAnnouncements] = useState<Id<'announcements'>[]>([]);
    const [postToDelete, setPostToDelete] = useState<Id<'posts'> | null>(null);
    const [postToReport, setPostToReport] = useState<Id<'posts'> | null>(null);

    const loadFeedData = async () => {
        try {
            const [postsRes, annRes] = await Promise.all([
                fetch('/api/posts').then(r => r.json()),
                fetch('/api/announcements').then(r => r.json())
            ]);
            setPosts(postsRes);
            setAnnouncements(annRes.filter((a: AnnouncementData) => a.isVisible));
        } catch (err) {
            console.error('Failed to load community feed data:', err);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            loadFeedData();
        }
    }, [isAuthenticated]);

    if (!isAuthenticated || !currentUser) {
        return <LoginPrompt />;
    }

    const handleAddPost = async (postData: { textContent: string; imageBase64?: string; poll?: Poll; videoUrl?: string; videoBase64?: string; releaseDate?: string; }) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    textContent: postData.textContent,
                    imageUrl: postData.imageBase64,
                    videoUrl: postData.videoUrl || postData.videoBase64,
                    poll: postData.poll,
                    releaseDate: postData.releaseDate
                })
            });
            if (res.ok) {
                const newPost = await res.json();
                setPosts(prev => [newPost, ...prev]);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdatePostText = async (postId: Id<'posts'>, newText: string) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch(`/api/posts/${postId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ textContent: newText })
            });
            if (res.ok) {
                const updatedPost = await res.json();
                setPosts(prev => prev.map(p => p._id === postId ? updatedPost : p));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeletePost = (postId: Id<'posts'>) => setPostToDelete(postId);
    const handleReportPost = (postId: Id<'posts'>) => setPostToReport(postId);

    const confirmDeletePost = async () => {
        if (postToDelete) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await fetch(`/api/posts/${postToDelete}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    setPosts(prev => prev.filter(p => p._id !== postToDelete));
                }
            } catch (err) {
                console.error(err);
            }
            setPostToDelete(null);
        }
    };
    
    const confirmReportPost = () => {
        if(postToReport) {
            console.log(`Post ${postToReport} reported.`);
            setPostToReport(null);
        }
    };

    const handleToggleReaction = async (postId: Id<'posts'>, emoji: string) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch(`/api/posts/${postId}/reactions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ type: emoji })
            });
            if (res.ok) {
                const updatedPost = await res.json();
                setPosts(prev => prev.map(p => p._id === postId ? updatedPost : p));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleVote = async (postId: Id<'posts'>, optionId: string) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch(`/api/posts/${postId}/vote`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ optionId })
            });
            if (res.ok) {
                const updatedPost = await res.json();
                setPosts(prev => prev.map(p => p._id === postId ? updatedPost : p));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddComment = async (postId: Id<'posts'>, textContent: string) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch(`/api/posts/${postId}/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ textContent })
            });
            if (res.ok) {
                const updatedPost = await res.json();
                setPosts(prev => prev.map(p => p._id === postId ? updatedPost : p));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteComment = async (postId: Id<'posts'>, commentId: string) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (res.ok) {
                const updatedPost = await res.json();
                setPosts(prev => prev.map(p => p._id === postId ? updatedPost : p));
            }
        } catch (err) {
            console.error(err);
        }
    };
    
    const handleDismissAnnouncement = (id: Id<'announcements'>) => {
        setDismissedAnnouncements([...dismissedAnnouncements, id]);
    };

    const visibleAnnouncements = announcements.filter(a => !dismissedAnnouncements.includes(a._id));

    return (
        <div className="container mx-auto p-4 sm:p-6 md:p-8 flex-1 flex flex-col">
            <ConfirmationDialog
                isOpen={!!postToDelete}
                onClose={() => setPostToDelete(null)}
                onConfirm={confirmDeletePost}
                title="Delete Post"
                message="Are you sure you want to permanently delete this post?"
                confirmText="Delete"
            />
             <ConfirmationDialog
                isOpen={!!postToReport}
                onClose={() => setPostToReport(null)}
                onConfirm={confirmReportPost}
                title="Report Post"
                message="Are you sure you want to report this post for violating community guidelines?"
                confirmText="Report"
            />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 grow">
                {/* Main Feed */}
                <main className="lg:col-span-2 space-y-6">
                    <AnimatePresence>
                        {visibleAnnouncements.map(ann => (
                            <motion.div key={ann._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                                <Announcement announcement={ann} onDismiss={handleDismissAnnouncement} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    <CreatePost onAddPost={handleAddPost} currentUserAvatar={currentUser.avatarUrl!} />
                    <AnimatePresence>
                        {posts.map(post => (
                            <Post
                                key={post._id}
                                post={post}
                                currentUser={currentUser}
                                handleVote={handleVote}
                                handleToggleReaction={handleToggleReaction}
                                handleDeletePost={handleDeletePost}
                                handleReportPost={handleReportPost}
                                handleAddComment={handleAddComment}
                                handleUpdatePostText={handleUpdatePostText}
                                handleDeleteComment={handleDeleteComment}
                            />
                        ))}
                    </AnimatePresence>
                </main>

                {/* Sidebar */}
                <aside className="lg:col-span-1 space-y-6 sticky top-24">
                    <Leaderboard />
                    <UpcomingEvents events={mockUpcomingEvents} />
                </aside>
            </div>
        </div>
    );
};

export default CommunityFeed;