import React, { useMemo } from 'react';
import { CommunityPost, Author } from '../types';
import { mockAuthors, mockCommunityPosts } from '../data/mockData';
import { TrophyIcon } from '../constants/icons';

interface LeaderboardEntry {
    author: Author;
    score: number;
    rank: number;
}

const calculateScores = (posts: CommunityPost[], authors: { [key: string]: Author }): LeaderboardEntry[] => {
    const scores: { [userId: string]: number } = {};

    // Initialize scores for all authors
    Object.keys(authors).forEach(authorId => {
        scores[authorId] = 0;
    });

    posts.forEach(post => {
        // 5 points for each post
        scores[post.author.id] = (scores[post.author.id] || 0) + 5;

        // 1 point for each reaction received on the post
        Object.values(post.reactions).forEach(reactors => {
            scores[post.author.id] = (scores[post.author.id] || 0) + reactors.length;
        });

        // 2 points for each comment made
        post.comments.forEach(comment => {
            scores[comment.author.id] = (scores[comment.author.id] || 0) + 2;
        });
    });

    const sortedUsers = Object.entries(scores)
        .map(([userId, score]) => ({
            author: authors[userId],
            score,
        }))
        .filter(entry => !!entry.author) // Filter out any potential undefined authors
        .sort((a, b) => b.score - a.score);
    
    // Add rank
    return sortedUsers.map((user, index) => ({
        ...user,
        rank: index + 1,
    }));
};

const Leaderboard: React.FC = () => {
    const leaderboardData = useMemo(() => calculateScores(mockCommunityPosts, mockAuthors), [mockCommunityPosts, mockAuthors]);

    const rankColors: { [key: number]: string } = {
        1: 'bg-amber-400 text-amber-900',
        2: 'bg-slate-400 text-slate-900',
        3: 'bg-amber-600 text-amber-100',
    };

    return (
        <div className="bg-brand-light-bg p-4 rounded-lg border border-brand-border">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <TrophyIcon className="w-5 h-5 text-brand-primary" />
                Community Leaderboard
            </h3>
            <ul className="space-y-3">
                {leaderboardData.slice(0, 5).map(({ author, score, rank }) => (
                    <li key={author.id} className="flex items-center gap-3">
                        <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${rankColors[rank] || 'bg-slate-700 text-slate-200'}`}>
                            {rank}
                        </span>
                        <img src={author.avatarUrl} alt={author.name} className="w-9 h-9 rounded-full object-cover" />
                        <div className="flex-grow">
                            <p className="font-semibold text-white text-sm truncate">{author.name}</p>
                            <p className="text-xs text-slate-400">{score} Points</p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Leaderboard;