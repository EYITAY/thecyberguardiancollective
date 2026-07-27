import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quiz } from '../types';
import Button from './Button';
import { CheckIcon, XIcon } from '../constants/icons';

interface QuizProps {
    quiz: Quiz;
    onComplete: (score: number) => void;
}

const QuizComponent: React.FC<QuizProps> = ({ quiz, onComplete }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<number[]>([]);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [score, setScore] = useState(0);

    const currentQuestion = quiz.questions[currentQuestionIndex];

    const handleAnswerSelect = (optionIndex: number) => {
        if (isSubmitted) return;
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestionIndex] = optionIndex;
        setUserAnswers(newAnswers);
    };

    const handleNext = () => {
        if (currentQuestionIndex < quiz.questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const handleSubmit = () => {
        let correctAnswers = 0;
        quiz.questions.forEach((q, index) => {
            if (q.correctAnswerIndex === userAnswers[index]) {
                correctAnswers++;
            }
        });
        const finalScore = Math.round((correctAnswers / quiz.questions.length) * 100);
        setScore(finalScore);
        setIsSubmitted(true);
    };
    
    const isPassed = score >= quiz.passingScore;

    if (isSubmitted) {
        return (
            <div className="bg-slate-900/50 p-6 rounded-lg text-center">
                 <h2 className={`text-3xl font-bold mb-2 ${isPassed ? 'text-brand-primary' : 'text-red-500'}`}>
                    {isPassed ? 'Quiz Passed!' : 'Try Again'}
                </h2>
                <p className="text-xl text-white mb-4">Your Score: {score}%</p>
                <p className="text-slate-400 mb-6">{isPassed ? "Great job! You've successfully completed this module." : `You need ${quiz.passingScore}% to pass. Review the material and try again!`}</p>
                <Button onClick={() => onComplete(score)}>
                    Continue
                </Button>
            </div>
        );
    }

    return (
        <div className="bg-slate-900/50 p-6 rounded-lg">
            <header className="mb-6">
                <h2 className="text-2xl font-bold text-white">{quiz.title}</h2>
                <p className="text-slate-400">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
            </header>

            <AnimatePresence mode="wait">
                <motion.div
                    key={currentQuestionIndex}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.2 }}
                >
                    <p className="text-lg font-semibold text-white mb-4">{currentQuestion.question}</p>
                    <div className="space-y-3">
                        {currentQuestion.options.map((option, index) => {
                            const isSelected = userAnswers[currentQuestionIndex] === index;
                            return (
                                <button
                                    key={index}
                                    onClick={() => handleAnswerSelect(index)}
                                    className={`w-full text-left p-3 border-2 rounded-lg transition-colors flex items-center gap-3 ${isSelected ? 'border-brand-primary bg-brand-primary/10' : 'border-brand-border hover:bg-brand-border/50'}`}
                                >
                                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${isSelected ? 'border-brand-primary bg-brand-primary' : 'border-slate-500'}`}/>
                                    <span className="text-slate-200">{option}</span>
                                </button>
                            );
                        })}
                    </div>
                </motion.div>
            </AnimatePresence>

            <footer className="mt-8 pt-4 border-t border-brand-border flex justify-end">
                {currentQuestionIndex < quiz.questions.length - 1 ? (
                     <Button onClick={handleNext} disabled={userAnswers[currentQuestionIndex] === undefined}>
                        Next Question
                    </Button>
                ) : (
                    <Button onClick={handleSubmit} disabled={userAnswers[currentQuestionIndex] === undefined}>
                        Submit Quiz
                    </Button>
                )}
            </footer>
        </div>
    );
};

export default QuizComponent;