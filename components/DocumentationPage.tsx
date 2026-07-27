import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheckIcon, GraduationCapIcon } from '../constants/icons';

const DocumentationPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'overview' | 'tiers' | 'rules'>('overview');

    return (
        <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in-up">
            {/* Page Header */}
            <header className="text-center mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-black rounded-full uppercase tracking-wider mb-3">
                    <ShieldCheckIcon className="w-4 h-4" />
                    <span>Official Resource Guide</span>
                </div>
                <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
                    Documentation & Community Rules
                </h1>
                <p className="mt-3 text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
                    Learn how to navigate our learning portals, complete family challenges, select the right membership tier, and respect our cooperative guidelines.
                </p>
            </header>

            {/* Tabbed Navigation */}
            <div className="flex border-b border-brand-border mb-8 gap-1 overflow-x-auto pb-1 scrollbar-hide">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-5 py-3 text-sm font-bold rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
                        activeTab === 'overview'
                            ? 'text-brand-primary border-brand-primary bg-brand-primary/5'
                            : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/20'
                    }`}
                >
                    📖 Mission & How It Works
                </button>
                <button
                    onClick={() => setActiveTab('tiers')}
                    className={`px-5 py-3 text-sm font-bold rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
                        activeTab === 'tiers'
                            ? 'text-brand-primary border-brand-primary bg-brand-primary/5'
                            : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/20'
                    }`}
                >
                    💎 Subscription Tiers
                </button>
                <button
                    onClick={() => setActiveTab('rules')}
                    className={`px-5 py-3 text-sm font-bold rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
                        activeTab === 'rules'
                            ? 'text-brand-primary border-brand-primary bg-brand-primary/5'
                            : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/20'
                    }`}
                >
                    ⚖️ Community Rules & Safety
                </button>
            </div>

            {/* Tab Contents */}
            <div className="bg-brand-light-bg border border-brand-border rounded-xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none"></div>

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-black text-white flex items-center gap-2">
                            <span>🛡️ The Cyber Guardian Mission</span>
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                            The Cyber Guardian Collective is a collaborative, family-focused platform designed to educate all generations on active digital defense. We replace sterile, boring IT checklists with engaging family-oriented learning pathways, real-world simulations, and collective progress tracking.
                        </p>

                        <div className="border-t border-slate-800/60 my-6"></div>

                        <h3 className="text-lg font-bold text-white mb-3">🎮 Core Interactive Systems</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-slate-950/40 p-5 rounded-lg border border-slate-800">
                                <h4 className="font-extrabold text-brand-secondary text-sm flex items-center gap-2">
                                    <span>🌐 Household Security Index</span>
                                </h4>
                                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                    A score from 0 to 100 that represents your household's active defense configurations. Update router administration credentials, sign shared family media agreements, and complete credential audits to watch your score increase.
                                </p>
                            </div>

                            <div className="bg-slate-950/40 p-5 rounded-lg border border-slate-800">
                                <h4 className="font-extrabold text-brand-secondary text-sm flex items-center gap-2">
                                    <span>🔥 Active Safety Streak</span>
                                </h4>
                                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                    Keep digital safety top of mind. Use the daily check-in feature with your household to maintain an active learning and audit streak, building secure habits over consecutive days and weeks.
                                </p>
                            </div>

                            <div className="bg-slate-950/40 p-5 rounded-lg border border-slate-800">
                                <h4 className="font-extrabold text-brand-secondary text-sm flex items-center gap-2">
                                    <span>🤝 Collective Challenges</span>
                                </h4>
                                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                    Collaborate with other households globally. When your household completes router securements or family pledges, you can contribute to the global counter, pushing the worldwide collective closer to defense milestones!
                                </p>
                            </div>

                            <div className="bg-slate-950/40 p-5 rounded-lg border border-slate-800">
                                <h4 className="font-extrabold text-brand-secondary text-sm flex items-center gap-2">
                                    <span>🏆 Milestone Badges & Certificates</span>
                                </h4>
                                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                    Earn badges based on completed courses. Complete cooperative quizzes together as a household to unlock gorgeous, official, printable <strong>Family Certificates of Digital Hygiene</strong>!
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-slate-800/60 my-6"></div>

                        <h3 className="text-lg font-bold text-white mb-3">🚀 Getting Started</h3>
                        <ol className="list-decimal list-inside space-y-3 text-xs sm:text-sm text-slate-300">
                            <li><strong>Create Your Account:</strong> Complete registration to become a member of the collective.</li>
                            <li><strong>Perform Wi-Fi & Password Checks:</strong> Visit the Dashboard and check off items in the Household Security Index to build your initial score.</li>
                            <li><strong>Begin a Course:</strong> Head to the Resources page to choose your first guide and earn the <em>Family Shield Defender</em> badge.</li>
                            <li><strong>Test Scenarios:</strong> Open the Interactive Quiz with your kids to discuss real-world online hazards and earn printable certificates.</li>
                        </ol>
                    </div>
                )}

                {/* SUBSCRIPTION TIERS TAB */}
                {activeTab === 'tiers' && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-black text-white flex items-center gap-2">
                            <span>💎 Plan Structure & Capabilities</span>
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                            To accommodate different families and learning needs, the Collective provides three levels of access. Choose the tier that matches your household's security objectives.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                            {/* Unsubscribed / Basic */}
                            <div className="bg-slate-950/30 p-5 rounded-lg border border-slate-800 flex flex-col justify-between">
                                <div>
                                    <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-800 text-slate-300 uppercase">Basic</span>
                                    <h3 className="text-lg font-bold text-white mt-2">Unsubscribed</h3>
                                    <p className="text-xs text-slate-400 mt-1">Free public access level</p>
                                    <div className="border-t border-slate-800/60 my-3"></div>
                                    <ul className="space-y-2 text-xs text-slate-300">
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> View landing and public blogs
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Read Community feed discussions
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-500 line-through">
                                            <span>✗</span> Interactive Dashboard access
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-500 line-through">
                                            <span>✗</span> Premium course resources
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-500 line-through">
                                            <span>✗</span> AI Coaching & simulations
                                        </li>
                                    </ul>
                                </div>
                                <p className="text-[10px] text-slate-500 mt-4 italic">No credit card required</p>
                            </div>

                            {/* Monthly Subscription */}
                            <div className="bg-brand-primary/5 p-5 rounded-lg border border-brand-primary/30 flex flex-col justify-between relative">
                                <div className="absolute top-3 right-3 px-2 py-0.5 bg-brand-primary/20 text-brand-primary text-[8px] font-bold rounded uppercase tracking-wider">Popular</div>
                                <div>
                                    <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-brand-primary/20 text-brand-primary uppercase">Core Access</span>
                                    <h3 className="text-lg font-bold text-white mt-2">Monthly</h3>
                                    <p className="text-xs text-slate-400 mt-1">Full guardian learning suite</p>
                                    <div className="border-t border-slate-800/60 my-3"></div>
                                    <ul className="space-y-2 text-xs text-slate-300">
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Complete dashboard & index tracking
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Post & comment on Community feed
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Learn all premium guides & courses
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Earn certified family badges
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-500 line-through">
                                            <span>✗</span> AI Practice Zone access
                                        </li>
                                    </ul>
                                </div>
                                <p className="text-[10px] text-brand-primary mt-4 font-bold">Unlocks core checklists & lessons</p>
                            </div>

                            {/* Annual Subscription */}
                            <div className="bg-brand-secondary/5 p-5 rounded-lg border border-brand-secondary/30 flex flex-col justify-between">
                                <div>
                                    <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-brand-secondary/20 text-brand-secondary uppercase">Elite Defense</span>
                                    <h3 className="text-lg font-bold text-white mt-2">Annual</h3>
                                    <p className="text-xs text-slate-400 mt-1">Unlimited power & custom simulation</p>
                                    <div className="border-t border-slate-800/60 my-3"></div>
                                    <ul className="space-y-2 text-xs text-slate-300">
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Everything in Monthly plan
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Full access to **AI Practice Zone**
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Chat with custom coaching AI personas
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Unlimited monthly model credits
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> Direct support & verification badges
                                        </li>
                                    </ul>
                                </div>
                                <p className="text-[10px] text-brand-secondary mt-4 font-bold">Comprehensive home cyber-shield</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* COMMUNITY RULES TAB */}
                {activeTab === 'rules' && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-black text-white flex items-center gap-2">
                            <span>⚖️ Community Rules & Code of Conduct</span>
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                            Welcome to the Cyber Guardian Collective! To preserve a safe, constructive, and highly informative space for all households, members are strictly required to adhere to these community rules.
                        </p>

                        <div className="border-t border-slate-800/60 my-6"></div>

                        <div className="space-y-5">
                            <div className="flex gap-4 items-start">
                                <div className="text-2xl p-2 bg-slate-900 rounded-lg text-brand-primary">🛡️</div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">1. Absolute Privacy First</h3>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                        Never post actual passwords, physical home locations, private phone numbers, IP addresses, or exact router access details in the Community Feed. Always speak in general scenarios or use simulated credentials (e.g., "password123"). Highlighting real-world exposures in your posts will result in immediate removal.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="text-2xl p-2 bg-slate-900 rounded-lg text-brand-primary">👨‍👩‍👧</div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">2. Support All Learning Levels</h3>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                        Our members range from certified security architects to grandmothers setting up their first smartphones. Never demean or gatekeep because of technical simple-mindedness. Be patient, explain clearly, and encourage progress at all speeds.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="text-2xl p-2 bg-slate-900 rounded-lg text-brand-primary">🧼</div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">3. Keep Content Clean & Family-Safe</h3>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                        Because parents and children review this collective together, all text, media, comments, and links must remain strictly family-safe. Language must be helpful and clean. Swearing, aggressive political debates, or sharing malicious files/scripts is prohibited.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="text-2xl p-2 bg-slate-900 rounded-lg text-brand-primary">🚫</div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">4. Zero Commercial Spam or Unofficial Links</h3>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                        Do not post referral codes, promotional advertisements, affiliate links, or links to unofficial download pages (e.g., free mod APK links). Only recommend verified, official links from reputable developers or manufacturers (e.g. Apple App Store, Google Play, official hardware support pages).
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="text-2xl p-2 bg-slate-900 rounded-lg text-brand-primary">🤝</div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">5. Safe Space & Respect</h3>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                        Commit to kindness, patience, and supporting other guardians across all learning speeds. Every household deserves to learn without judgment.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="text-2xl p-2 bg-slate-900 rounded-lg text-brand-primary">🔑</div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">6. Privacy First Guidelines</h3>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                        Promise to never post live passwords, credentials, IP addresses, or home network details. Keeping confidential network metadata private keeps all our families secure.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="text-2xl p-2 bg-slate-900 rounded-lg text-brand-primary">🧸</div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">7. Family-Friendly Conduct</h3>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                        Agree to keep all discussions, uploads, and links clean and appropriate for all age groups. We maintain a friendly learning workspace for multi-generational security teams.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-slate-800/60 my-6"></div>

                        <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-lg">
                            <p className="text-xs text-amber-300 leading-relaxed font-semibold">
                                🚨 Note on Violations: Guardians who ignore these guidelines will receive up to one warning. Continued or severe violations (e.g. posting active passwords or malware links) will lead to immediate, irreversible suspension of membership privileges.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DocumentationPage;
