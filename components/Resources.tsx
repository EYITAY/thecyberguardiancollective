import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ContentItem, Course, Tier, Author } from '../types';
import { SearchIcon, TagIcon, XIcon, CheckIcon } from '../constants/icons';
import Button from './Button';
import useCourseProgress from '../hooks/useCourseProgress';
import { useAuth } from './AIAssistant';

// Helper to determine if user has access
const hasAccess = (requiredTier: Tier, userTier: Tier) => {
    // Free content is accessible to everyone
    if (requiredTier === Tier.UNSUBSCRIBED) return true;
    
    // Annual subscribers can access all content
    if (userTier === Tier.ANNUAL) return true;
    
    // Monthly subscribers can access Monthly and Unsubscribed content
    if (userTier === Tier.MONTHLY && requiredTier === Tier.MONTHLY) return true;

    return false;
};

type FilterType = 'all' | 'article' | 'video' | 'toolkit' | 'interactive';

const SectionHeader: React.FC<{ title: string, subtitle: string }> = ({ title, subtitle }) => (
    <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-white">{title}</h2>
        <p className="text-slate-400 mt-3">{subtitle}</p>
    </div>
);

const ComingSoonOverlay: React.FC<{ releaseDate: string }> = ({ releaseDate }) => {
    const formattedDate = new Date(releaseDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
    });
    return (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 rounded-lg z-10">
            <p className="text-white font-bold text-lg mb-1">Coming Soon</p>
            <p className="text-slate-300 text-sm">Available on {formattedDate}</p>
        </div>
    );
};

const LockOverlay: React.FC<{ userTier: Tier }> = ({ userTier }) => {
    const isMonthly = userTier === Tier.MONTHLY;

    const buttonProps = {
        as: Link,
        to: '/#pricing',
        children: isMonthly ? 'Upgrade to Annual' : 'View Plans'
    };
    
    const text = isMonthly ? 'Upgrade to Annual to Access' : 'Subscription Required';

    return (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 rounded-lg z-10">
            <p className="text-white font-semibold text-sm mb-3">{text}</p>
            <Button {...buttonProps} size="sm" className="!bg-brand-secondary !text-amber-900 hover:!bg-yellow-400" />
        </div>
    );
};

const CourseCard: React.FC<{ course: Course, currentUser: Author }> = ({ course, currentUser }) => {
    const isScheduled = course.releaseDate && new Date(course.releaseDate) > new Date();
    const canAccess = hasAccess(course.requiredTier, currentUser.tier);
    const { calculateProgressPercent, isCourseComplete } = useCourseProgress();
    const progress = calculateProgressPercent(course._id, course);
    const completed = isCourseComplete(course._id, course);

    return (
        <div className={`bg-brand-light-bg border rounded-lg overflow-hidden flex flex-col group relative transition-all duration-300 ${completed ? 'border-brand-primary' : 'border-brand-border'}`}>
            <div className="relative">
                <img src={course.imageUrl} alt={course.title} className="w-full h-48 object-cover" />
                 {completed && (
                    <div className="absolute top-2 right-2 bg-brand-primary text-brand-navy px-2 py-1 text-xs font-bold rounded-full flex items-center gap-1 z-10">
                        <CheckIcon className="w-4 h-4" />
                        COMPLETED
                    </div>
                )}
            </div>
            <div className="p-5 flex-grow flex flex-col">
                <h3 className="font-bold text-white mb-2">{course.title}</h3>
                <p className="text-sm text-slate-400 mt-2 mb-4 flex-grow">{course.summary}</p>
                
                {canAccess && !isScheduled && (
                    <>
                        {/* Progress Bar: Only show if progress has started and not complete */}
                        {progress > 0 && !completed && (
                            <div className="mb-4">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs font-semibold text-brand-primary">Progress</span>
                                    <span className="text-xs font-semibold text-slate-300">{progress}% Complete</span>
                                </div>
                                <div className="w-full bg-slate-700 rounded-full h-1.5">
                                    <div className="bg-brand-primary h-1.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                                </div>
                            </div>
                        )}

                        <Button as={Link} to={`/courses/${course._id}`} variant="secondary" size="sm" className="mt-auto">
                           {completed ? 'Review Course' : (progress > 0 ? 'Continue Course' : 'Start Course')}
                        </Button>
                    </>
                )}
            </div>
            {isScheduled ? (
                <ComingSoonOverlay releaseDate={course.releaseDate!} />
            ) : !canAccess ? (
                <LockOverlay userTier={currentUser.tier} />
            ) : null}
        </div>
    );
};

const FilterButton: React.FC<{
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, count, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors whitespace-nowrap ${
      isActive ? 'bg-brand-primary text-brand-navy' : 'bg-brand-light-bg hover:bg-slate-700/50 text-slate-300'
    }`}
  >
    {label} <span className={`ml-1.5 px-2 py-0.5 rounded-full text-xs ${isActive ? 'bg-brand-navy/20' : 'bg-slate-700'}`}>{count}</span>
  </button>
);

const ResourceCard: React.FC<{ resource: ContentItem, currentUser: Author }> = ({ resource, currentUser }) => {
    const isScheduled = resource.releaseDate && new Date(resource.releaseDate) > new Date();
    const canAccess = hasAccess(resource.requiredTier, currentUser.tier);
    const linkPath = `/resources/${resource._id}`;

    const tagColors = ['bg-teal-500/20 text-teal-300', 'bg-sky-500/20 text-sky-300', 'bg-indigo-500/20 text-indigo-300', 'bg-pink-500/20 text-pink-300', 'bg-amber-500/20 text-amber-300'];

    return (
        <motion.div layout className="bg-brand-light-bg border border-brand-border rounded-lg overflow-hidden flex flex-col group transition-transform duration-300 hover:scale-105 relative">
            <div className="relative">
                <img src={resource.imageUrl} alt={resource.title} className="w-full h-48 object-cover" />
            </div>
            
            <div className="p-5 flex flex-col flex-grow">
                 <h3 className="font-bold text-white leading-tight mb-2 group-hover:text-brand-primary transition-colors">{resource.title}</h3>
                
                <div className="flex flex-wrap gap-1.5 mb-2 items-center">
                    {resource.tags?.slice(0, 3).map((tag, index) => (
                        <span key={tag} className={`px-2 py-0.5 text-xs font-semibold rounded-full ${tagColors[index % tagColors.length]}`}>{tag}</span>
                    ))}
                    {resource.tags && resource.tags.length > 3 && (
                        <span className="text-xs text-slate-400">...</span>
                    )}
                </div>
                
                <p className="text-sm text-slate-400 line-clamp-2 flex-grow">{resource.summary}</p>
                
                <div className="mt-4 pt-4 border-t border-brand-border">
                    {canAccess && !isScheduled ? (
                        <Link to={linkPath} className="text-xs font-semibold text-brand-primary hover:underline">
                            Read More &rarr;
                        </Link>
                    ) : (
                         <span className="text-xs font-semibold text-slate-500 cursor-not-allowed">Read More &rarr;</span>
                    )}
                </div>
            </div>

             {isScheduled ? (
                <ComingSoonOverlay releaseDate={resource.releaseDate!} />
            ) : !canAccess ? (
                <LockOverlay userTier={currentUser.tier} />
            ) : null}
        </motion.div>
    );
};


const Resources: React.FC<{ resources: ContentItem[]; courses: Course[]; }> = ({ resources, courses }) => {
    const { currentUser } = useAuth();
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTag, setActiveTag] = useState<string | null>(null);
    const [isTagDropdownOpen, setIsTagDropdownOpen] = useState(false);
    const tagDropdownRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (tagDropdownRef.current && !tagDropdownRef.current.contains(event.target as Node)) {
                setIsTagDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const visibleResources = useMemo(() => {
        return resources;
    }, [resources]);
    
    const visibleCourses = useMemo(() => {
        return courses;
    }, [courses]);

    const allTags = useMemo(() => {
        const tags = new Set<string>();
        visibleResources.forEach(r => r.tags?.forEach(t => tags.add(t)));
        return Array.from(tags).sort();
    }, [visibleResources]);

    const filteredResources = useMemo(() => {
        return visibleResources
            .filter(item => activeFilter === 'all' || item.type === activeFilter)
            .filter(item => !activeTag || item.tags?.includes(activeTag))
            .filter(item => {
                const term = searchTerm.toLowerCase();
                return term === '' ||
                       item.title.toLowerCase().includes(term) ||
                       item.summary.toLowerCase().includes(term) ||
                       item.tags?.some(t => t.toLowerCase().includes(term));
            });
    }, [activeFilter, searchTerm, activeTag, visibleResources]);
    
    const filters: FilterType[] = ['all', 'article', 'video', 'toolkit'];

    const handleTagSelect = (tag: string | null) => {
        setActiveTag(tag);
        setIsTagDropdownOpen(false);
    }

    if (!currentUser) {
        return null;
    }

    return (
        <div className="animate-fade-in-up">
            {/* Premium Courses Section */}
            <section className="mb-16">
                <SectionHeader 
                    title="Access Our Premium Courses"
                    subtitle="Go deeper with step-by-step video guides on critical digital safety topics, exclusively for subscribers."
                />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleCourses.map(course => <CourseCard key={course._id} course={course} currentUser={currentUser} />)}
                </div>
            </section>
            
            {/* Resource Library Section */}
            <section>
                <SectionHeader 
                    title="Resource Library"
                    subtitle="Browse our curated collection or use the search bar to find the information you need."
                />
                
                {/* Search and Filter Controls */}
                <div className="max-w-4xl mx-auto mb-8 space-y-4">
                    <div className="relative">
                        <SearchIcon className="absolute top-1/2 left-4 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                        <input 
                            type="text"
                            placeholder="Search by title, summary, or tag..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-brand-light-bg border border-brand-border rounded-full py-3 pr-4 pl-11 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                        />
                    </div>
                    <div className="flex justify-center items-center flex-wrap gap-2">
                         {filters.map(filter => {
                            const count = filter === 'all' ? visibleResources.length : visibleResources.filter(r => r.type === filter).length;
                            if (count > 0) {
                                return (
                                    <FilterButton 
                                        key={filter}
                                        label={filter.charAt(0).toUpperCase() + filter.slice(1) + 's'}
                                        count={count}
                                        isActive={activeFilter === filter}
                                        onClick={() => setActiveFilter(filter)}
                                    />
                                );
                            }
                            return null;
                        })}
                         <div className="relative" ref={tagDropdownRef}>
                            <button 
                                onClick={() => setIsTagDropdownOpen(!isTagDropdownOpen)}
                                className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors whitespace-nowrap flex items-center gap-2 ${activeTag ? 'bg-brand-primary text-brand-navy' : 'bg-brand-light-bg hover:bg-slate-700/50 text-slate-300'}`}
                            >
                               <TagIcon className="w-4 h-4" />
                               {activeTag || 'All Tags'}
                               {activeTag && <XIcon onClick={(e) => { e.stopPropagation(); handleTagSelect(null); }} className="w-4 h-4 bg-black/20 rounded-full p-0.5" />}
                            </button>
                            <AnimatePresence>
                            {isTagDropdownOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-56 bg-slate-700 border border-slate-600 rounded-md shadow-lg z-20 p-1 max-h-60 overflow-y-auto"
                                >
                                    <button onClick={() => handleTagSelect(null)} className="block w-full text-left px-3 py-1.5 text-sm rounded-md hover:bg-slate-600 text-slate-200 font-semibold">All Tags</button>
                                    {allTags.map(tag => (
                                        <button key={tag} onClick={() => handleTagSelect(tag)} className="block w-full text-left px-3 py-1.5 text-sm rounded-md hover:bg-slate-600 text-slate-200">{tag}</button>
                                    ))}
                                </motion.div>
                            )}
                            </AnimatePresence>
                         </div>
                    </div>
                </div>

                {/* Grid */}
                 <AnimatePresence>
                    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredResources.length > 0 ? (
                            filteredResources.map(resource => (
                                <ResourceCard key={resource._id} resource={resource} currentUser={currentUser} />
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <h3 className="text-xl font-semibold text-white">No Resources Found</h3>
                                <p className="text-slate-400 mt-2">Try adjusting your search or filters.</p>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

            </section>
        </div>
    );
};

export default Resources;