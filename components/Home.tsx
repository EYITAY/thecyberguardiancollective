import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { CheckIcon, QuoteIcon, PlusIcon, GuardianShieldIcon, BrainIcon } from '../constants/icons';
import { mockTestimonials, mockFaqs, mockSocialProofUsers } from '../data/mockData';
import { Testimonial, FAQItem, Plan, Tier } from '../types';
import { useAuth } from './AIAssistant';


const Section: React.FC<{ children: React.ReactNode, className?: string, id?: string }> = ({ children, className = '', id }) => (
    <section id={id} className={`py-16 md:py-24 ${className}`}>
        <div className="container mx-auto px-4">
            {children}
        </div>
    </section>
);

const SectionHeader: React.FC<{ title: string, subtitle: string }> = ({ title, subtitle }) => (
    <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-white">{title}</h2>
        <p className="text-slate-400 mt-3">{subtitle}</p>
    </div>
);

const PricingCard: React.FC<{ plan: Plan; onSubscribe: () => Promise<void>; isSubscribing: boolean; }> = ({ plan, onSubscribe, isSubscribing }) => {
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();

    const handleSubscribeClick = () => {
        if (isAuthenticated) {
            onSubscribe();
        } else {
            login();
        }
    };
    
    return (
        <div className={`bg-brand-light-bg border ${plan.isMostPopular ? 'border-brand-secondary' : 'border-brand-border'} rounded-xl p-8 flex flex-col relative h-full`}>
            {plan.isMostPopular && (
                <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-brand-secondary text-amber-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {plan.badge}
                </div>
            )}
            <h3 className="text-2xl font-bold text-white text-center">{plan.name} Plan</h3>
            <p className="text-4xl font-extrabold text-white text-center my-4">
                {plan.priceDisplay}
                <span className="text-base font-medium text-slate-400 ml-1">{plan.billingCycle}</span>
            </p>
            <p className="text-sm text-slate-400 text-center mb-6">{plan.billingInfo}</p>
            
            <ul className="space-y-4 mb-8 flex-grow">
                {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                        <CheckIcon className="w-5 h-5 text-brand-primary flex-shrink-0 mr-3 mt-1" />
                        <span className="text-slate-300">{feature}</span>
                    </li>
                ))}
            </ul>
            
            <Button onClick={handleSubscribeClick} variant={plan.isMostPopular ? 'primary' : 'secondary'} className="w-full" disabled={isSubscribing}>
                {isSubscribing ? 'Redirecting...' : plan.ctaText}
            </Button>
        </div>
    );
};

const FAQAccordion: React.FC<{ item: FAQItem }> = ({ item }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-brand-border">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left py-5"
                aria-expanded={isOpen}
            >
                <span className="font-semibold text-white text-lg">{item.question}</span>
                <motion.div
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <PlusIcon className="w-6 h-6 text-brand-primary" />
                </motion.div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <p className="text-slate-400 pb-5 pr-6">{item.answer}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const FeatureCard: React.FC<{ title: string; description: string }> = ({ title, description }) => (
    <div className="bg-brand-light-bg p-6 rounded-lg border border-brand-border text-center">
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-slate-400">{description}</p>
    </div>
);


const Home: React.FC = () => {
    const location = useLocation();
    const [typedText, setTypedText] = useState('');
    const [wordIndex, setWordIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const words = ["spouse", "parents", "students", "child", "wards", "neighbors", "partner", "family", "business"];
    const [isSubscribing, setIsSubscribing] = useState<Tier | null>(null);

    useEffect(() => {
        const hash = window.location.hash;
        if (hash.includes('pricing') || location.hash.includes('pricing')) {
            setTimeout(() => {
                const el = document.getElementById('pricing');
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 200);
        }
    }, [location]);

    const handleSubscribe = async (tier: Tier) => {
        setIsSubscribing(tier);
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/payments/checkout-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ planName: tier })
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
            setIsSubscribing(null);
        }
    };


    useEffect(() => {
        const typingSpeed = 150;
        const deletingSpeed = 75;
        const delay = 1500;

        const handleTyping = () => {
            const currentWord = words[wordIndex];
            if (isDeleting) {
                setTypedText(currentWord.substring(0, typedText.length - 1));
                if (typedText === '') {
                    setIsDeleting(false);
                    setWordIndex((prevIndex) => (prevIndex + 1) % words.length);
                }
            } else {
                setTypedText(currentWord.substring(0, typedText.length + 1));
                if (typedText === currentWord) {
                    setTimeout(() => setIsDeleting(true), delay);
                }
            }
        };

        const timeout = setTimeout(handleTyping, isDeleting ? deletingSpeed : typingSpeed);
        return () => clearTimeout(timeout);
    }, [typedText, isDeleting, wordIndex, words]);

    const plans: Plan[] = [
        {
            name: Tier.MONTHLY,
            price: 27,
            priceDisplay: '$27',
            billingCycle: '/month',
            billingInfo: 'Billed monthly.',
            features: [
                'Access a  premium course',
                'Access to some monthly webinars with experts',
                'Full access to the parent community forum',
                'Acess to some toolkits and workbooks',
            ],
            isMostPopular: false,
            ctaText: 'Sign Up Now',
        },
        {
            name: Tier.ANNUAL,
            price: 277,
            priceDisplay: '$277',
            billingCycle: '/year',
            billingInfo: 'Save over 20%!',
            features: [
                'Everything in Monthlly tier',
                'Access to all premium courses',
                'Exclusive monthly webinars with experts',
                'Full access to the parent community forum',
                'AI Persona Practice Zone (50 credits/month)',
                'Includes a physical Family Welcome Pack',
            ],
            isMostPopular: true,
            ctaText: 'Sign Up Now',
            badge: 'Best Value',
        }
    ];

    return (
        <div className="flex-1 flex flex-col">
            {/* Hero Section */}
            <section className="relative flex items-center min-h-[70vh] pt-[11rem] pb-[5rem] md:pt-52 md:pb-28 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-accent via-brand-navy to-brand-purple opacity-30 animate-gradient-pan"></div>
                    <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-brand-primary rounded-full opacity-10 mix-blend-lighten filter blur-2xl animate-float"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-brand-secondary rounded-full opacity-10 mix-blend-lighten filter blur-3xl animate-float" style={{ animationDelay: '3s' }}></div>
                </div>
                <div className="container mx-auto px-4 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="text-center md:text-left">
                            <motion.h1 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-4"
                            >
                                Be a Cyber Guardian to your <span className="text-brand-primary whitespace-nowrap">{typedText}</span><span className="text-brand-primary animate-blink">|</span>
                            </motion.h1>
                            <motion.p 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                                className="text-lg md:text-xl text-slate-300 max-w-xl mx-auto md:mx-0 mb-8"
                            >
                                The Cyber Guardian Collective provides the tools, knowledge, and community to protect your family online.
                            </motion.p>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
                                className="flex justify-center md:justify-start items-center gap-4 flex-wrap mb-8"
                            >
                                <Button as={Link} to="/community" size="lg">Join Community</Button>
                                <Button as={Link} to="/resources" size="lg" variant="secondary">Explore Resources</Button>
                            </motion.div>
                            
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.6 }}
                                className="flex items-center justify-center md:justify-start"
                            >
                                <div className="flex -space-x-2 overflow-hidden">
                                    {mockSocialProofUsers.slice(0, 7).map(user => (
                                        <img key={user.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-brand-navy" src={user.avatarUrl} alt={user.name} />
                                    ))}
                                </div>
                                <p className="ml-3 text-sm text-slate-400">Join <span className="font-bold text-white">1,000+</span> Parents & Guardians</p>
                            </motion.div>
                        </div>
                        <div className="hidden md:flex justify-center items-center">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 1.0, ease: [0, 0.71, 0.2, 1.01] }}
                             >
                                <GuardianShieldIcon className="w-64 h-64 lg:w-80 lg:h-80 text-brand-primary animate-float" />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>
            
            {/* AI Persona Practice Zone Section */}
            <section id="practice-zone" className="py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
                        <div className="text-center md:text-left">
                             <h2 className="text-3xl md:text-4xl font-extrabold text-white">Practice Difficult Conversations in a Safe Space</h2>
                             <p className="text-slate-400 mt-4 mb-6">Our groundbreaking AI Persona Practice Zone lets you rehearse conversations with AI-powered characters. Build confidence before you talk to your teen, a skeptical co-parent, or a well-meaning grandparent.</p>
                             <Button as={Link} to="/practice" size="lg">
                                <BrainIcon className="w-5 h-5 mr-2" />
                                Start Practicing Now
                            </Button>
                        </div>
                        <div className="flex justify-center items-center">
                             <div className="relative w-full max-w-md p-6 bg-brand-light-bg rounded-xl border border-brand-border">
                                <div className="text-center text-6xl mb-4">🤔</div>
                                <h3 className="text-center font-bold text-white text-xl">The Curious Teen</h3>
                                <p className="text-slate-400 text-center text-sm mb-4">"Why can't I just have my phone in my room at night? All my friends do."</p>
                                <div className="bg-slate-700 p-3 rounded-lg text-sm text-slate-300">
                                    You: <span className="animate-blink">|</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            
            {/* Who Is This For Section */}
            <Section>
                <SectionHeader 
                    title="Who is The Cyber Guardian Collective For?"
                    subtitle="Our community is a safe haven for anyone guiding the next generation through the digital landscape."
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    <FeatureCard title="Parents & Guardians" description="Get practical advice and support for navigating digital parenting challenges, from screen time to online safety." />
                    <FeatureCard title="Educators" description="Access resources and lesson plans to teach digital citizenship and online safety in your classroom." />
                    <FeatureCard title="Community Leaders" description="Find tools to foster a culture of digital responsibility in your local community, school, or organization." />
                </div>
            </Section>

            {/* Testimonials Section */}
            <Section className="bg-slate-900/50">
                <SectionHeader title="What Our Members Are Saying" subtitle="Don't just take our word for it. Here's how we've helped families like yours." />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {mockTestimonials.map((testimonial, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.5 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            <div className="bg-brand-light-bg p-6 rounded-lg h-full flex flex-col border border-brand-border">
                                <QuoteIcon className="w-8 h-8 text-brand-primary/50 mb-4" />
                                <p className="text-slate-300 mb-4 flex-grow">"{testimonial.quote}"</p>
                                <div>
                                    <p className="font-bold text-white">{testimonial.authorName}</p>
                                    <p className="text-sm text-slate-400">{testimonial.authorRole}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </Section>

            {/* Pricing Section */}
            <Section id="pricing">
                <SectionHeader title="Choose Your Plan" subtitle="Unlock the full potential of The Cyber Guardian Collective with a premium subscription." />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
                    {plans.map(plan => <PricingCard key={plan.name} plan={plan} onSubscribe={() => handleSubscribe(plan.name)} isSubscribing={isSubscribing === plan.name} />)}
                </div>
            </Section>

            {/* FAQ Section */}
            <Section>
                <SectionHeader title="Frequently Asked Questions" subtitle="Have questions? We have answers. If you can't find what you're looking for, feel free to contact us." />
                <div className="max-w-3xl mx-auto">
                    {mockFaqs.map((faq, index) => <FAQAccordion key={index} item={faq} />)}
                </div>
            </Section>

            {/* Final CTA Section */}
            <Section className="bg-gradient-to-r from-brand-primary/10 to-brand-purple/10">
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-white">Ready to Become a Cyber Guardian?</h2>
                    <p className="text-slate-400 mt-3 mb-8">Join our community today and gain the confidence to guide your family safely through the digital world.</p>
                    <Button as="a" href="/#pricing" size="lg">Get Started Now</Button>
                </div>
            </Section>
        </div>
    );
};

export default Home;
