import React, { useState } from 'react';
import { Tier } from '../types';
import Button from './Button';
import { GuardianShieldIcon } from '../constants/icons';
import { useAuth } from './AIAssistant';

interface UpgradeRequiredProps {
    featureName?: string;
    userTier: Tier;
    displayMode?: 'full' | 'inline';
    targetTier?: Tier;
}

const UpgradeRequired: React.FC<UpgradeRequiredProps> = ({ 
    featureName = "this content", 
    userTier, 
    displayMode = 'full',
    targetTier = Tier.ANNUAL 
}) => {
    const { isAuthenticated, login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const isMonthly = userTier === Tier.MONTHLY;
    
    let title = "Subscription Required";
    let message = `Access to ${featureName} requires a premium subscription. Sign up today to unlock all our exclusive content.`;
    let buttonText = "View Subscription Plans";

    if (targetTier === Tier.ANNUAL) {
        if (isMonthly) {
            title = "Upgrade to Annual Subscription";
            message = `To access ${featureName}, an Annual Subscription is required. As a Monthly subscriber, you can upgrade your plan today to unlock interactive AI practice personas, certificate earnings, and full advanced tools.`;
            buttonText = "Upgrade to Annual";
        } else {
            title = "Annual Subscription Required";
            message = `Access to ${featureName} requires an Annual subscription. Join our Annual plan today to start practicing with our AI personas and earning verified certifications.`;
            buttonText = "Subscribe to Annual";
        }
    } else if (targetTier === Tier.MONTHLY) {
        title = "Monthly Subscription Required";
        message = `Access to ${featureName} is available on our premium plans. Subscribe to our Monthly tier today to get instant access to premium courses, expert workbooks, and community forums.`;
        buttonText = "Subscribe to Monthly";
    } else {
        title = "Subscription Required";
        message = `Access to ${featureName} requires a premium subscription. Sign up today to unlock our exclusive content.`;
        buttonText = "View Subscription Plans";
    }
        
    const handleUpgradeClick = async () => {
        if (!isAuthenticated) {
            login();
            return;
        }
        setIsLoading(true);
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/payments/checkout-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ planName: targetTier })
            });

            if (res.ok) {
                const data = await res.json();
                if (data.checkoutUrl) {
                    window.location.href = data.checkoutUrl;
                }
            } else {
                const errData = await res.json().catch(() => ({ error: 'Failed to initiate checkout.' }));
                alert(errData.error || 'Failed to initiate checkout.');
            }
        } catch (error) {
            console.error('Subscription error:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (displayMode === 'inline') {
        return (
            <div className="bg-slate-900/50 border-l-4 border-brand-secondary p-6 rounded-r-lg text-center my-8">
                <GuardianShieldIcon className="w-16 h-16 text-brand-secondary/50 mb-3 mx-auto animate-pulse" />
                <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                <p className="text-slate-400 max-w-md mx-auto mb-4">{message}</p>
                <Button 
                    onClick={handleUpgradeClick} 
                    disabled={isLoading}
                    variant="primary"
                >
                    {isLoading ? "Redirecting to Payment..." : buttonText}
                </Button>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-brand-bg min-h-[60vh] max-w-4xl mx-auto my-12">
            <div className="max-w-md w-full bg-brand-light-bg border border-brand-border rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-brand-secondary/10 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
                
                <div className="inline-flex items-center justify-center p-5 bg-brand-secondary/10 rounded-full mb-6 text-brand-secondary">
                    <GuardianShieldIcon className="w-16 h-16" />
                </div>
                
                <h1 className="text-3xl font-extrabold text-white mb-3 tracking-tight">{title}</h1>
                <p className="text-slate-400 text-sm mb-8 leading-relaxed">{message}</p>
                
                <Button 
                    onClick={handleUpgradeClick} 
                    disabled={isLoading}
                    variant="primary" 
                    size="lg" 
                    className="w-full px-8 py-3 font-semibold shadow-lg shadow-brand-secondary/20 transition-all duration-300 transform hover:scale-[1.02]"
                >
                    {isLoading ? "Redirecting to Payment..." : buttonText}
                </Button>
            </div>
        </div>
    );
};

export default UpgradeRequired;
