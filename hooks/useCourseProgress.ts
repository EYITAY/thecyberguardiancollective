import { useState, useEffect, useCallback } from 'react';
import { Course, CourseProgress, Id } from '../types';
import { useAuth } from '../components/AIAssistant';

// New structure: { [userId]: { [courseId]: CourseProgress } }
type AllUsersProgressState = Record<string, Record<string, CourseProgress>>;

const useCourseProgress = () => {
    const { currentUser } = useAuth();
    const [allProgress, setAllProgress] = useState<AllUsersProgressState>({});

    useEffect(() => {
        try {
            const savedProgress = localStorage.getItem('allCourseProgress');
            if (savedProgress && savedProgress !== 'undefined' && savedProgress !== 'null') {
                try {
                    const parsed = JSON.parse(savedProgress);
                    if (parsed && typeof parsed === 'object') {
                        setAllProgress(parsed);
                    }
                } catch (jsonErr) {
                    console.error("Corrupted course progress in localStorage, resetting", jsonErr);
                    setAllProgress({});
                }
            }
        } catch (e) {
            console.error("Failed to load course progress from localStorage", e);
        }
    }, []);

    const updateAndPersistProgress = useCallback((courseId: Id<'courses'>, updater: (prevProgress: CourseProgress) => CourseProgress) => {
        if (!currentUser) return;

        setAllProgress(prevAll => {
            const currentUserProgress = prevAll[currentUser._id] || {};
            const currentCourseProgress = currentUserProgress[courseId] || { 
                _id: '' as Id<'courseProgress'>,
                _creationTime: 0,
                userId: currentUser._id,
                courseId: courseId,
                completedModules: [], 
                quizScores: {}, 
                certificateEarned: false, 
                completionDate: null 
            };
            const newCourseProgress = updater(currentCourseProgress);

            const updatedUserProgress = { ...currentUserProgress, [courseId]: newCourseProgress };
            const updatedAllProgress = { ...prevAll, [currentUser._id]: updatedUserProgress };

            try {
                localStorage.setItem('allCourseProgress', JSON.stringify(updatedAllProgress));
            } catch (e) {
                console.error("Failed to save course progress to localStorage", e);
            }
            return updatedAllProgress;
        });
    }, [currentUser]);

    const getCourseProgress = useCallback((courseId: Id<'courses'>, userId?: Id<'users'>): CourseProgress => {
        const targetUserId = userId || currentUser?._id;
        // FIX: Ensure the default returned object satisfies the CourseProgress interface.
        const defaultProgress: CourseProgress = { 
            _id: '' as Id<'courseProgress'>, 
            _creationTime: 0, 
            userId: (targetUserId || '') as Id<'users'>, 
            courseId: courseId, 
            completedModules: [], 
            quizScores: {}, 
            certificateEarned: false, 
            completionDate: null 
        };

        if (!targetUserId) return defaultProgress;

        const userProgress = allProgress[targetUserId] || {};
        return userProgress[courseId] || defaultProgress;
    }, [allProgress, currentUser]);

    const calculateProgressPercent = useCallback((courseId: Id<'courses'>, course: Course | undefined): number => {
        if (!course) return 0;
        const courseProgress = getCourseProgress(courseId);
        if (course.modules.length === 0) return 0;
        const completedCount = courseProgress.completedModules.length;
        return Math.round((completedCount / course.modules.length) * 100);
    }, [getCourseProgress]);

    const isModuleComplete = useCallback((courseId: Id<'courses'>, moduleId: string): boolean => {
        const courseProgress = getCourseProgress(courseId);
        return courseProgress.completedModules.includes(moduleId);
    }, [getCourseProgress]);

    const completeModule = useCallback((courseId: Id<'courses'>, moduleId: string) => {
        updateAndPersistProgress(courseId, (currentProgress) => {
            if (!currentProgress.completedModules.includes(moduleId)) {
                return {
                    ...currentProgress,
                    completedModules: [...currentProgress.completedModules, moduleId],
                };
            }
            return currentProgress;
        });
    }, [updateAndPersistProgress]);

    const saveQuizScore = useCallback((courseId: Id<'courses'>, quizId: string, score: number) => {
        updateAndPersistProgress(courseId, (currentProgress) => ({
            ...currentProgress,
            quizScores: {
                ...currentProgress.quizScores,
                [quizId]: score,
            },
        }));
    }, [updateAndPersistProgress]);

    const isCourseComplete = useCallback((courseId: Id<'courses'>, course: Course): boolean => {
        const courseProgress = getCourseProgress(courseId);
        if (course.modules.length === 0) return false;

        const allModulesCompleted = course.modules.every(module => 
            courseProgress.completedModules.includes(module.id)
        );

        if (!allModulesCompleted) return false;

        const allQuizzesPassed = course.modules
            .filter(m => m.type === 'quiz' && m.quiz)
            .every(m => (courseProgress.quizScores[m.quiz!.id] || 0) >= m.quiz!.passingScore);

        return allQuizzesPassed;
    }, [getCourseProgress]);
    
    const hasCertificate = useCallback((courseId: Id<'courses'>, userId?: Id<'users'>): boolean => {
        return getCourseProgress(courseId, userId).certificateEarned;
    }, [getCourseProgress]);

    const earnCertificate = useCallback((courseId: Id<'courses'>) => {
        updateAndPersistProgress(courseId, (currentProgress) => {
            if (!currentProgress.certificateEarned) {
                return { 
                    ...currentProgress, 
                    certificateEarned: true,
                    completionDate: new Date().toISOString() 
                };
            }
            return currentProgress;
        });
    }, [updateAndPersistProgress]);

    return {
        getCourseProgress,
        calculateProgressPercent,
        isModuleComplete,
        completeModule,
        saveQuizScore,
        isCourseComplete,
        hasCertificate,
        earnCertificate,
    };
};

export default useCourseProgress;