import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import Switch from './Switch';
import { Tier, Author } from '../types';
import { useAuth } from './AIAssistant';

const SectionCard: React.FC<{ title: string; children: React.ReactNode; footer?: React.ReactNode }> = ({ title, children, footer }) => (
    <div className="bg-brand-light-bg border border-brand-border rounded-lg flex flex-col">
        <header className="p-4 border-b border-brand-border">
            <h2 className="text-lg font-bold text-white">{title}</h2>
        </header>
        <div className="p-4 space-y-4 flex-grow">
            {children}
        </div>
        {footer && (
            <footer className="bg-slate-900/50 px-4 py-3 border-t border-brand-border rounded-b-lg">
                {footer}
            </footer>
        )}
    </div>
);

const InputField: React.FC<{ label: string; id: string; type: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; disabled?: boolean }> = ({ label, id, type, value, onChange, disabled }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition disabled:opacity-50"
        />
    </div>
);

const SubscriptionContent: React.FC<{ user: Author }> = ({ user }) => {
    switch(user.tier) {
        case Tier.MONTHLY:
            return (
                <>
                    <p className="text-slate-300 mb-4">You are currently on the <span className="font-bold text-brand-primary">{user.tier}</span> plan. Upgrade to Annual and save over 20%!</p>
                    <Button
                        className="w-full !bg-brand-secondary !text-amber-900 hover:!bg-yellow-400"
                        as={Link}
                        to="/#pricing"
                    >
                        Upgrade to Annual
                    </Button>
                </>
            );
        case Tier.ANNUAL:
            return <p className="text-slate-300">You have the <span className="font-bold text-brand-primary">{user.tier}</span> plan. You have access to all our features!</p>;
        default:
            return (
                 <>
                    <p className="text-slate-300 mb-4">You are not currently subscribed. Unlock all features by signing up!</p>
                    <Button as={Link} to="/#pricing" className="w-full">View Plans</Button>
                </>
            );
    }
};

const Settings: React.FC = () => {
    const { currentUser: user } = useAuth();
    
    const [profile, setProfile] = useState({
        name: '',
        email: '',
    });
    const [notifications, setNotifications] = useState({
        newFollower: true,
        postComment: true,
        productUpdates: false,
    });
    
    useEffect(() => {
        if (user) {
            setProfile({
                name: user.name || '',
                email: user.email || '',
            });
        }
    }, [user]);

    if (!user) {
        return null;
    }

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setProfile(prev => ({ ...prev, [id]: value }));
    };

    const handleNotificationChange = (key: keyof typeof notifications, value: boolean) => {
        setNotifications(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="max-w-7xl mx-auto animate-fade-in-up">
            <header className="mb-8">
                <h1 className="text-4xl font-extrabold text-white">Settings</h1>
                <p className="text-slate-400 mt-1">Manage your account and preferences.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Profile Information */}
                    <SectionCard 
                        title="Profile Information"
                        footer={<div className="flex justify-end"><Button>Save Changes</Button></div>}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Full Name" id="name" type="text" value={profile.name} onChange={handleProfileChange} />
                            <InputField label="Email Address" id="email" type="email" value={profile.email} onChange={handleProfileChange} />
                        </div>
                    </SectionCard>

                    {/* Change Password */}
                    <SectionCard 
                        title="Change Password"
                        footer={<div className="flex justify-end"><Button>Update Password</Button></div>}
                    >
                        <InputField label="Current Password" id="currentPassword" type="password" value="" onChange={() => {}} />
                        <InputField label="New Password" id="newPassword" type="password" value="" onChange={() => {}} />
                        <InputField label="Confirm New Password" id="confirmPassword" type="password" value="" onChange={() => {}} />
                    </SectionCard>
                </div>

                <div className="lg:col-span-1 space-y-8">
                    {/* Subscription */}
                    <SectionCard
                        title="Subscription"
                        footer={
                            user.tier !== Tier.UNSUBSCRIBED ? (
                                <div className="flex justify-end">
                                    <Button variant='secondary' size="sm">Manage Billing</Button>
                                </div>
                            ) : undefined
                        }
                    >
                        <SubscriptionContent user={user} />
                    </SectionCard>
                    
                    {/* Notification Preferences */}
                    <SectionCard title="Notification Preferences">
                        <Switch
                            label="New Follower"
                            description="Notify me when someone follows me."
                            checked={notifications.newFollower}
                            onChange={(val) => handleNotificationChange('newFollower', val)}
                        />
                        <Switch
                            label="Post Comment"
                            description="Notify me when someone comments on my post."
                            checked={notifications.postComment}
                            onChange={(val) => handleNotificationChange('postComment', val)}
                        />
                        <Switch
                            label="Product Updates"
                            description="Receive emails about new features."
                            checked={notifications.productUpdates}
                            onChange={(val) => handleNotificationChange('productUpdates', val)}
                        />
                    </SectionCard>
                </div>
            </div>
        </div>
    );
};

export default Settings;
