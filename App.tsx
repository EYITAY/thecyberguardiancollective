import React, { lazy, Suspense, useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, NavLink } from 'react-router-dom';

import AccessibilityToggle from './components/AccessibilityToggle';
import AIChatbotWidget from './components/AIChatbotWidget';
import Footer from './components/Footer';
import HeaderAuth from './components/HeaderAuth';

import { staticContent } from './data/staticContent';
import { ShieldCheckIcon } from './constants/icons';
import { Tier, ContentItem, Course, AIPersona } from './types';
import { useAuth } from './components/AIAssistant';
import { mockResources, mockCourses, mockPersonas } from './data/mockData';


// Lazy-load route components for code-splitting
const CommunityFeed = lazy(() => import('./components/CommunityFeed'));
const Resources = lazy(() => import('./components/Resources'));
const ResourceDetail = lazy(() => import('./components/ResourceDetail'));
const CourseDetail = lazy(() => import('./components/CourseDetail'));
const Certificate = lazy(() => import('./components/Certificate'));
const Dashboard = lazy(() => import('./components/Dashboard'));
const Settings = lazy(() => import('./components/Settings'));
const Home = lazy(() => import('./components/Home'));
const AIPractice = lazy(() => import('./components/AIPractice'));
const Admin = lazy(() => import('./components/Admin'));
const AdminAuthPortal = lazy(() => import('./components/AdminAuthPortal'));
const AccessDenied = lazy(() => import('./components/AccessDenied'));
const UpgradeRequired = lazy(() => import('./components/UpgradeRequired'));
const LoginRequired = lazy(() => import('./components/LoginRequired'));
const StaticPage = lazy(() => import('./components/StaticPage'));
const Merch = lazy(() => import('./components/Merch'));
const Contact = lazy(() => import('./components/Contact'));
const ProfilePage = lazy(() => import('./components/ProfilePage'));
const VerificationPage = lazy(() => import('./components/VerificationPage'));
const DocumentationPage = lazy(() => import('./components/DocumentationPage'));


const PageWrapper = ({ children }: { children?: React.ReactNode }) => (
    <div className="container mx-auto p-4 sm:p-6 md:p-8 flex-1 flex flex-col">
        {children}
    </div>
);

const AdminPageWrapper = ({ children }: { children?: React.ReactNode }) => {
    const [isVerifying, setIsVerifying] = useState(true);
    const [isValid, setIsValid] = useState(false);

    useEffect(() => {
        const verifyAdminOnServer = async () => {
            const token = localStorage.getItem('authToken');
            if (!token) {
                setIsValid(false);
                setIsVerifying(false);
                return;
            }
            try {
                const res = await fetch('/api/admin/verify', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.valid) {
                        setIsValid(true);
                    } else {
                        setIsValid(false);
                    }
                } else {
                    setIsValid(false);
                }
            } catch (err) {
                console.error('Server-side admin verification failed:', err);
                setIsValid(false);
            } finally {
                setIsVerifying(false);
            }
        };
        verifyAdminOnServer();
    }, []);

    if (isVerifying) {
        return (
            <div className="w-full flex-1 flex flex-col items-center justify-center text-white p-8">
                <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-slate-400 text-sm font-medium animate-pulse">Verifying Administrator Credentials on Server...</p>
            </div>
        );
    }

    if (!isValid) {
        return (
            <Suspense fallback={<div className="text-white p-8 text-center">Loading...</div>}>
                <div className="container mx-auto p-4 sm:p-6 md:p-8 flex-1 flex flex-col">
                    <AccessDenied />
                </div>
            </Suspense>
        );
    }

    return (
        <div className="w-full p-4 sm:p-6 md:p-8 flex-1 flex flex-col animate-fade-in-up">
            {children}
        </div>
    );
};

const App: React.FC = () => {
    const { isAuthenticated, currentUser, isLoading, updateCurrentUser } = useAuth();
    
    // Live state powered by Express backend API
    const [resources, setResources] = useState<ContentItem[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [personas, setPersonas] = useState<AIPersona[]>([]);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const [resData, courseData, personaData] = await Promise.all([
                    fetch('/api/resources').then(r => r.json()),
                    fetch('/api/courses').then(r => r.json()),
                    fetch('/api/personas').then(r => r.json())
                ]);
                setResources(resData);
                setCourses(courseData);
                setPersonas(personaData);
            } catch (err) {
                console.error('Failed to load application data:', err);
                // Fallback to static mock data if server fails
                setResources(mockResources);
                setCourses(mockCourses);
                setPersonas(mockPersonas);
            }
        };
        loadInitialData();
    }, []);

    // Payment success webhook / simulation callback parser
    useEffect(() => {
        const handlePaymentConfirm = async () => {
            const hash = window.location.hash;
            if (hash.includes('payment=success')) {
                // Immediately clean hash to prevent re-triggering loops
                const queryPart = hash.split('?')[1];
                window.location.hash = '#/dashboard';
                
                if (!queryPart) return;
                const params = new URLSearchParams(queryPart);
                const plan = params.get('plan');
                const sessionId = params.get('session_id');

                if (plan && sessionId) {
                    const token = localStorage.getItem('authToken');
                    if (token) {
                        try {
                            const res = await fetch('/api/payments/confirm', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({ plan, sessionId })
                            });
                            if (res.ok) {
                                const data = await res.json();
                                if (data.success) {
                                    // Update client credentials and plan status
                                    localStorage.setItem('authToken', data.token);
                                    updateCurrentUser(data.user);
                                    alert(`Thank you for your purchase! Your account has been verified with Stripe and upgraded to the ${plan} Plan.`);
                                }
                            } else {
                                const errData = await res.json().catch(() => ({ error: 'Failed to verify Stripe payment session.' }));
                                alert(`Payment Verification Error: ${errData.error || 'Could not verify payment with Stripe.'}`);
                            }
                        } catch (err) {
                            console.error('Failed to confirm payment checkout:', err);
                            alert('Network error while verifying payment with Stripe.');
                        }
                    } else {
                        alert('Please sign in to complete payment confirmation.');
                    }
                }
            } else if (hash.includes('payment=cancel')) {
                window.location.hash = '#/settings';
                alert('Payment checkout was cancelled or not completed.');
            }
        };

        handlePaymentConfirm();
        window.addEventListener('hashchange', handlePaymentConfirm);
        return () => window.removeEventListener('hashchange', handlePaymentConfirm);
    }, [updateCurrentUser]);

    const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
      isActive ? 'bg-brand-primary text-brand-navy' : 'text-gray-300 hover:bg-brand-light-bg hover:text-white'
    }`;

    if (isLoading) {
      return <div className="w-full flex-1 flex items-center justify-center text-white">Loading...</div>;
    }

    return (
        <HashRouter>
            <div className="flex flex-col min-h-screen bg-brand-navy main-content-wrapper">
                <header className="bg-slate-800/80 backdrop-blur-sm p-4 border-b border-brand-border sticky top-0 z-40">
                    <nav className="container mx-auto flex justify-between items-center">
                        <Link to="/" className="text-2xl font-extrabold text-white tracking-tight flex items-baseline gap-2">
                            <span className="font-light text-2xl mr-1">The</span>
                            <span><span className="text-brand-primary">Cyber</span>Guardian</span>
                            <span className="font-light text-xl tracking-normal">Collective</span>
                        </Link>
                        <div className="flex items-center space-x-1 sm:space-x-2">
                           {isAuthenticated ? (
                                <>
                                    <NavLink to="/" className={navLinkClasses}>Home</NavLink>
                                    <NavLink to="/dashboard" className={navLinkClasses}>Dashboard</NavLink>
                                    <NavLink to="/community" className={navLinkClasses}>Community</NavLink>
                                    <NavLink to="/resources" className={navLinkClasses}>Resources</NavLink>
                                    <NavLink to="/practice" className={navLinkClasses}>Practice Zone</NavLink>
                                    <NavLink to="/settings" className={navLinkClasses}>Settings</NavLink>
                                    {currentUser?.role === 'Admin' && (
                                        <NavLink to="/admin" className={navLinkClasses}>
                                            <ShieldCheckIcon className="w-4 h-4" />
                                            Admin
                                        </NavLink>
                                    )}
                                </>
                           ) : (
                                <>
                                    <NavLink to="/" className={navLinkClasses}>Home</NavLink>
                                </>
                           )}
                           <HeaderAuth />
                        </div>
                    </nav>
                </header>

                <main className="flex-1 flex flex-col">
                    <Suspense fallback={<div className="w-full flex-1 flex items-center justify-center text-white">Loading...</div>}>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/docs" element={<PageWrapper><DocumentationPage /></PageWrapper>} />

                            {/* Authenticated Routes with LoginRequired Fallback */}
                            <Route path="/dashboard" element={
                                isAuthenticated && currentUser ? (
                                    currentUser.tier === Tier.UNSUBSCRIBED ? (
                                        <PageWrapper><UpgradeRequired featureName="the Dashboard" userTier={currentUser.tier} targetTier={Tier.MONTHLY} /></PageWrapper>
                                    ) : (
                                        <PageWrapper><Dashboard resources={resources} courses={courses} /></PageWrapper>
                                    )
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/community" element={
                                isAuthenticated && currentUser ? (
                                    <CommunityFeed />
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/resources" element={
                                isAuthenticated && currentUser ? (
                                    currentUser.tier === Tier.UNSUBSCRIBED ? (
                                        <PageWrapper><UpgradeRequired featureName="the Resource Hub" userTier={currentUser.tier} targetTier={Tier.MONTHLY} /></PageWrapper>
                                    ) : (
                                        <PageWrapper><Resources resources={resources} courses={courses} /></PageWrapper>
                                    )
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/resources/:resourceId" element={
                                isAuthenticated && currentUser ? (
                                    currentUser.tier === Tier.UNSUBSCRIBED ? (
                                        <PageWrapper><UpgradeRequired featureName="our premium resources" userTier={currentUser.tier} targetTier={Tier.MONTHLY} /></PageWrapper>
                                    ) : (
                                        <PageWrapper><ResourceDetail resources={resources} /></PageWrapper>
                                    )
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/courses/:courseId" element={
                                isAuthenticated && currentUser ? (
                                    currentUser.tier === Tier.UNSUBSCRIBED ? (
                                        <PageWrapper><UpgradeRequired featureName="our premium courses" userTier={currentUser.tier} targetTier={Tier.MONTHLY} /></PageWrapper>
                                    ) : (
                                        <PageWrapper><CourseDetail courses={courses} /></PageWrapper>
                                    )
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/courses/:courseId/certificate" element={
                                isAuthenticated && currentUser ? (
                                    currentUser.tier === Tier.UNSUBSCRIBED ? (
                                        <PageWrapper><UpgradeRequired featureName="course certificates" userTier={currentUser.tier} targetTier={Tier.MONTHLY} /></PageWrapper>
                                    ) : (
                                        <Certificate courses={courses} />
                                    )
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/settings" element={
                                isAuthenticated && currentUser ? (
                                    <PageWrapper><Settings /></PageWrapper>
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/profile/:userId" element={
                                isAuthenticated && currentUser ? (
                                    <PageWrapper><ProfilePage courses={courses} /></PageWrapper>
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            
                            <Route path="/practice" element={
                                isAuthenticated && currentUser ? (
                                    <PageWrapper>
                                        {currentUser.tier === Tier.ANNUAL ? <AIPractice personas={personas} /> : <UpgradeRequired featureName="the AI Practice Zone" userTier={currentUser.tier} targetTier={Tier.ANNUAL} />}
                                    </PageWrapper>
                                ) : (
                                    <PageWrapper><LoginRequired /></PageWrapper>
                                )
                            } />
                            <Route path="/admin" element={
                                isAuthenticated && currentUser && currentUser.role === 'Admin' ? (
                                    <AdminPageWrapper>
                                        <Admin/>
                                    </AdminPageWrapper>
                                ) : (
                                    <PageWrapper><AdminAuthPortal /></PageWrapper>
                                )
                            } />
                            
                            <Route path="/verify/:certificateId" element={<VerificationPage />} />
                            <Route path="/terms-of-service" element={<PageWrapper><StaticPage title={staticContent.terms.title} content={staticContent.terms.content} /></PageWrapper>} />
                            <Route path="/privacy-policy" element={<PageWrapper><StaticPage title={staticContent.privacy.title} content={staticContent.privacy.content} /></PageWrapper>} />
                            <Route path="/cookie-policy" element={<PageWrapper><StaticPage title={staticContent.cookies.title} content={staticContent.cookies.content} /></PageWrapper>} />
                            <Route path="/refund-policy" element={<PageWrapper><StaticPage title={staticContent.refund.title} content={staticContent.refund.content} /></PageWrapper>} />
                            <Route path="/merch" element={<PageWrapper><Merch /></PageWrapper>} />
                            <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
                            <Route path="/eea" element={<PageWrapper><StaticPage title={staticContent.eea.title} content={staticContent.eea.content} /></PageWrapper>} />
                            <Route path="/ccpa" element={<PageWrapper><StaticPage title={staticContent.ccpa.title} content={staticContent.ccpa.content} /></PageWrapper>} />
                        </Routes>
                    </Suspense>
                </main>

                <Footer />
                
                <AccessibilityToggle />
                {isAuthenticated && <AIChatbotWidget />}
            </div>
        </HashRouter>
    );
};

export default App;