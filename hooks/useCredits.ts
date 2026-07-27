import { useState, useEffect, useCallback } from 'react';
import { Author } from '../types';

interface CreditState {
    creditsUsed: number;
    creditResetDate: string; // ISO string
}

// Store credit data per user ID
type AllUsersCreditState = Record<string, CreditState>;

const useCredits = (user: Author | null | undefined) => {
    const [creditState, setCreditState] = useState<CreditState>({
        creditsUsed: user?.creditsUsed || 0,
        creditResetDate: user?.creditResetDate || new Date().toISOString(),
    });

    const persistCreditState = useCallback((newState: CreditState) => {
        if (!user?._id) return;
        try {
            const raw = localStorage.getItem('userCredits');
            let allUsersState: AllUsersCreditState = {};
            if (raw && raw !== 'undefined' && raw !== 'null') {
                try {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object') {
                        allUsersState = parsed;
                    }
                } catch (e) {
                    allUsersState = {};
                }
            }
            allUsersState[user._id] = newState;
            localStorage.setItem('userCredits', JSON.stringify(allUsersState));
        } catch (e) {
            console.error("Failed to save credit state to localStorage", e);
        }
    }, [user?._id]);

    useEffect(() => {
        if (!user?._id) return;
        // Load state from local storage on initial mount
        try {
            const raw = localStorage.getItem('userCredits');
            let allUsersState: AllUsersCreditState = {};
            if (raw && raw !== 'undefined' && raw !== 'null') {
                try {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object') {
                        allUsersState = parsed;
                    }
                } catch (e) {
                    allUsersState = {};
                }
            }
            const userState = allUsersState[user._id];
            
            if (userState) {
                setCreditState(userState);
            } else {
                // Initialize from mock data if not in storage
                const nextReset = new Date();
                nextReset.setDate(nextReset.getDate() + 30);
                const initialState = {
                    creditsUsed: user.creditsUsed || 0,
                    creditResetDate: user.creditResetDate || nextReset.toISOString(),
                };
                setCreditState(initialState);
                persistCreditState(initialState);
            }
        } catch (e) {
            console.error("Failed to load credit state from localStorage", e);
        }
    }, [user?._id, user?.creditsUsed, user?.creditResetDate, persistCreditState]);


    const checkAndResetCredits = useCallback(() => {
        const now = new Date();
        const resetDate = new Date(creditState.creditResetDate);

        if (now > resetDate) {
            const nextResetDate = new Date();
            nextResetDate.setDate(nextResetDate.getDate() + 30);
            const newState = { creditsUsed: 0, creditResetDate: nextResetDate.toISOString() };
            setCreditState(newState);
            persistCreditState(newState);
        }
    }, [creditState.creditResetDate, persistCreditState]);

    useEffect(() => {
        checkAndResetCredits();
    }, [checkAndResetCredits]);

    const monthlyCredits = user?.monthlyCredits || 0;
    const remainingCredits = Math.max(0, monthlyCredits - creditState.creditsUsed);

    const useCredit = useCallback(() => {
        if (remainingCredits > 0) {
            const newCreditsUsed = creditState.creditsUsed + 1;
            const newState = { ...creditState, creditsUsed: newCreditsUsed };
            setCreditState(newState);
            persistCreditState(newState);
            return true;
        }
        return false;
    }, [remainingCredits, creditState, persistCreditState]);

    return {
        creditsUsed: creditState.creditsUsed,
        monthlyCredits,
        remainingCredits,
        creditResetDate: creditState.creditResetDate,
        useCredit,
        checkAndResetCredits,
    };
};

export default useCredits;