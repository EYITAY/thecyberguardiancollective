import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactConfetti from 'react-confetti';
import { CheckIcon, VideoIcon, ArticleIcon, FlagIcon, ArrowLeftIcon, ArrowRightIcon, CircleIcon, GraduationCapIcon } from '../constants/icons';
import Button from './Button';
import { Tier, Course, CourseModule, Author } from '../types';
import UpgradeRequired from './UpgradeRequired';
import useCourseProgress from '../hooks/useCourseProgress';
import QuizComponent from './Quiz';
import { useAuth } from './AIAssistant';

// Helper to determine if user has access using a tier hierarchy
const hasAccess = (requiredTier: Tier, userTier: Tier) => {
    const tierLevels: Record<Tier, number> = {
        [Tier.UNSUBSCRIBED]: 0,
        [Tier.MONTHLY]: 1,
        [Tier.ANNUAL]: 2,
    };
    return tierLevels[userTier] >= tierLevels[requiredTier];
};

// Renders the specific content for a module (video, reading, or quiz)
const ModuleViewer: React.FC<{ module: CourseModule, onQuizComplete: (score: number) => void }> = ({ module, onQuizComplete }) => {
    switch (module.type) {
        case 'video':
            return (
                <div className="aspect-video bg-black rounded-lg">
                    <iframe 
                        src={module.content} 
                        title={module.title} 
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                        className="w-full h-full rounded-lg"
                    ></iframe>
                </div>
            );
        case 'reading':
            return (
                <div className="prose prose-invert prose-lg max-w-none bg-slate-900/50 p-6 rounded-lg">
                    {module.content.split('\n').map((p, i) => <p key={i}>{p}</p>)}
                </div>
            );
        case 'quiz':
            if (!module.quiz) return <p>Quiz not available.</p>;
            return <QuizComponent quiz={module.quiz} onComplete={onQuizComplete} />;
        default:
            return <p>Module content not available.</p>;
    }
};


const CourseDetail: React.FC<{ courses: Course[] }> = ({ courses }) => {
    const { currentUser } = useAuth();
    const { courseId } = useParams<{ courseId: string }>();
    const course = courses.find(c => c._id === courseId);
    const navigate = useNavigate();
    const { 
        isModuleComplete, 
        completeModule, 
        saveQuizScore,
        isCourseComplete,
        calculateProgressPercent,
        earnCertificate
    } = useCourseProgress();
    
    const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
    const [showConfetti, setShowConfetti] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    
    useEffect(() => {
        // Reset initialization flag when navigating to a new course
        setIsInitialized(false);
    }, [courseId]);
    
    const completed = course ? isCourseComplete(course._id, course) : false;
    const progressPercent = course ? calculateProgressPercent(course._id, course) : 0;

    useEffect(() => {
        // Initializes the active module when the course is loaded and progress is available.
        // It runs only once per course visit thanks to the `isInitialized` flag.
        if (course && !completed && !isInitialized) {
            const firstIncomplete = course.modules.find(m => !isModuleComplete(course._id, m.id));
            const initialId = firstIncomplete ? firstIncomplete.id : (course.modules[0]?.id || null);
            setActiveModuleId(initialId);
            setIsInitialized(true);
        }
    }, [course, completed, isInitialized, isModuleComplete, progressPercent]);

    useEffect(() => {
        if (completed && course) {
            earnCertificate(course._id);
            setShowConfetti(true);
            const timer = setTimeout(() => setShowConfetti(false), 8000); // Confetti for 8 seconds
            return () => clearTimeout(timer);
        }
    }, [completed, course, earnCertificate]);
    
    if (!currentUser) {
        return null;
    }

    if (!course) {
        return (
            <div className="text-center py-20">
                <h1 className="text-3xl font-bold text-white mb-4">Course Not Found</h1>
                <p className="text-slate-400">We couldn't find the course you were looking for.</p>
                <Link to="/resources" className="mt-6 inline-block px-5 py-2 text-sm font-semibold text-brand-navy bg-brand-primary rounded-md hover:bg-teal-400 transition-colors">
                    Back to Resources
                </Link>
            </div>
        );
    }
    
    const isUpgraded = sessionStorage.getItem('isUpgradedToAnnual') === 'true';
    const effectiveUserTier = (isUpgraded && currentUser.tier === Tier.MONTHLY) ? Tier.ANNUAL : currentUser.tier;

    const canAccess = hasAccess(course.requiredTier, effectiveUserTier);

    const firstUncompletedPrereqId = course.prerequisites?.find(prereqId => {
        const prereqCourse = courses.find(c => c._id === prereqId);
        return prereqCourse ? !isCourseComplete(prereqId, prereqCourse) : false;
    });

    const firstUncompletedPrereq = firstUncompletedPrereqId ? courses.find(c => c._id === firstUncompletedPrereqId) : null;

    if (!canAccess) {
        return <UpgradeRequired featureName="this course" userTier={currentUser.tier} targetTier={course.requiredTier} />;
    }

    if (firstUncompletedPrereq) {
        return (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="flex-1 flex"
            >
                 <div className="flex-1 flex flex-col items-center justify-center text-center p-4 bg-brand-light-bg border border-brand-border rounded-lg">
                    <GraduationCapIcon className="w-24 h-24 text-brand-secondary/50 mb-4" />
                    <h1 className="text-4xl font-extrabold text-white mb-2">Prerequisite Required</h1>
                    <p className="text-slate-400 max-w-md mb-6">
                        You need to complete the course "{firstUncompletedPrereq.title}" before you can start this one.
                    </p>
                    <Button as={Link} to={`/courses/${firstUncompletedPrereq._id}`} size="lg">
                        Go to Prerequisite Course
                    </Button>
                </div>
            </motion.div>
        );
    }

    const activeModuleIndex = course.modules.findIndex(m => m.id === activeModuleId);
    const activeModule = course.modules[activeModuleIndex];

    const handleNavigateLesson = (direction: 'next' | 'prev') => {
        const newIndex = direction === 'next' ? activeModuleIndex + 1 : activeModuleIndex - 1;
        if (newIndex >= 0 && newIndex < course.modules.length) {
            setActiveModuleId(course.modules[newIndex].id);
        }
    };

    const advanceCourse = (quizScore?: number) => {
        if (!activeModule) return;

        let canAdvance = false;
        const isAlreadyComplete = isModuleComplete(course._id, activeModule.id);

        if (activeModule.type === 'quiz') {
            if (quizScore !== undefined && activeModule.quiz) {
                saveQuizScore(course._id, activeModule.quiz.id, quizScore);
                if (quizScore >= activeModule.quiz.passingScore) {
                    canAdvance = true;
                }
            }
        } else {
            canAdvance = true;
        }

        if (canAdvance && !isAlreadyComplete) {
            completeModule(course._id, activeModule.id);
        }

        const isLastModule = activeModuleIndex === course.modules.length - 1;
        if (canAdvance && !isLastModule) {
            handleNavigateLesson('next');
        }
    };
    
    const getModuleIcon = (type: CourseModule['type']) => {
        const props = { className: "w-4 h-4 text-slate-400" };
        switch(type) {
            case 'video': return <VideoIcon {...props} />;
            case 'reading': return <ArticleIcon {...props} />;
            case 'quiz': return <FlagIcon {...props} />;
            default: return null;
        }
    };
    
    if (!completed && !activeModule) {
        return (
             <div className="text-center py-20">
                <h1 className="text-3xl font-bold text-white mb-4">Loading Course...</h1>
                <p className="text-slate-400">Please wait while we prepare your learning experience.</p>
            </div>
        );
    }
    
    const isCurrentModuleComplete = activeModule ? isModuleComplete(course._id, activeModule.id) : false;

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col lg:flex-row gap-8 lg:min-h-[calc(100vh-200px)] relative"
        >
            {showConfetti && <ReactConfetti recycle={false} numberOfPieces={400} />}
            {/* Curriculum Sidebar */}
            <aside className="w-full lg:w-1/3 lg:max-w-sm flex-shrink-0 bg-brand-light-bg border border-brand-border rounded-lg p-5 self-start sticky top-24">
                <Link to="/resources" className="text-sm font-semibold text-brand-primary hover:underline mb-4 block">
                    &larr; All Courses
                </Link>
                <h2 className="text-xl font-bold text-white">{course.title}</h2>
                <div className="my-4">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-semibold text-brand-primary">Progress</span>
                        <span className="text-xs font-semibold text-slate-300">{progressPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-1.5">
                        <div className="bg-brand-primary h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                </div>
                 {completed && (
                    <Button size="sm" onClick={() => navigate(`/courses/${courseId}/certificate`)} className="w-full mb-4">
                        View Certificate
                    </Button>
                )}
                <nav>
                    <ul className="relative">
                        <div className="absolute left-[10px] top-2.5 bottom-2.5 w-0.5 bg-slate-700/50"></div>
                        {course.modules.map(module => {
                            const isCompleted = isModuleComplete(course._id, module.id);
                            const isActive = module.id === activeModuleId;
                            return (
                                <li key={module.id} className="relative z-10 my-1">
                                    <button
                                        onClick={() => setActiveModuleId(module.id)}
                                        className={`w-full flex items-center gap-3 p-2 rounded-md text-left transition-colors ${isActive ? 'bg-brand-primary/10' : 'hover:bg-slate-700/50'}`}
                                    >
                                        <div className={`flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-brand-light-bg border-2 ${isCompleted ? 'border-brand-primary' : isActive ? 'border-brand-primary' : 'border-slate-600'}`}>
                                            {isCompleted ? <CheckIcon className="w-3.5 h-3.5 text-brand-primary"/> : <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-brand-primary' : 'bg-slate-600'}`}></div>}
                                        </div>
                                        <div className="flex-grow">
                                            <p className={`font-semibold text-sm ${isActive ? 'text-brand-primary' : 'text-white'}`}>{module.title}</p>
                                            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                                                {getModuleIcon(module.type)}
                                                <span>{module.durationMinutes} min</span>
                                            </div>
                                        </div>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </aside>
            
            {/* Main Content Area */}
            <main className="flex-1 min-w-0 bg-brand-light-bg border border-brand-border rounded-lg flex flex-col">
                {completed ? (
                    <div className="flex-grow flex flex-col items-center justify-center text-center p-6">
                        <div className="text-6xl mb-4">🎉</div>
                        <h1 className="text-3xl font-bold text-brand-primary">Congratulations!</h1>
                        <p className="text-white text-lg mt-2">You've successfully completed the course.</p>
                        <Button size="lg" onClick={() => navigate(`/courses/${courseId}/certificate`)} className="mt-6">
                            View Your Certificate
                        </Button>
                    </div>
                ) : activeModule ? (
                    <>
                        <header className="p-6 border-b border-brand-border">
                            <h1 className="text-2xl font-bold text-white">{activeModule.title}</h1>
                        </header>
                        <div className="p-6 flex-grow">
                            <ModuleViewer module={activeModule} onQuizComplete={(score) => advanceCourse(score)} />
                        </div>
                        <footer className="p-4 border-t border-brand-border flex justify-between items-center bg-slate-900/50 rounded-b-lg">
                            <Button variant="secondary" onClick={() => handleNavigateLesson('prev')} disabled={activeModuleIndex === 0}>
                                <ArrowLeftIcon className="w-4 h-4 mr-1" /> Previous
                            </Button>
                            
                            {activeModule.type !== 'quiz' && (
                                <Button onClick={() => advanceCourse()} disabled={isCurrentModuleComplete}>
                                    {isCurrentModuleComplete ? 'Completed' : 'Mark as Complete & Continue'}
                                    {isCurrentModuleComplete && <CheckIcon className="w-4 h-4 ml-2" />}
                                </Button>
                            )}

                             {activeModule.type === 'quiz' && (
                                <div className="text-slate-400 font-semibold text-sm">
                                    Complete the quiz to continue
                                </div>
                            )}

                            <Button variant="secondary" onClick={() => handleNavigateLesson('next')} disabled={activeModuleIndex >= course.modules.length - 1}>
                                Next <ArrowRightIcon className="w-4 h-4 ml-1" />
                            </Button>
                        </footer>
                    </>
                ) : null}
            </main>
        </motion.div>
    );
};

export default CourseDetail;