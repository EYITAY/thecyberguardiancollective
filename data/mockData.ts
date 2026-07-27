import { CommunityPost, Author, ContentItem, Tier, Testimonial, FAQItem, Course, AIPersona, MerchItem, AnnouncementData, UpcomingEvent, Quiz } from '../types';
import { ArticleIcon, VideoIcon, ToolkitIcon, FlagIcon } from '../constants/icons';
import React from 'react';

// Mock Id type to replace Convex Id
type Id<T extends string> = string & { __tableName: T };

// Fix: Added email and tier properties to mock authors to match the updated Author interface.
export const mockAuthors: { [key: string]: Author } = {
    'user-1': {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Author interface.
        _id: 'mock_user_1' as Id<'users'>,
        _creationTime: 1672531200000,
        id: 'user-1',
        name: 'Elena Rodriguez',
        role: 'Admin',
        avatarUrl: 'https://i.pravatar.cc/150?u=user1',
        email: 'elena.rodriguez@example.com',
        tier: Tier.ANNUAL,
        monthlyCredits: 50,
        creditsUsed: 5,
        creditResetDate: '2025-10-01T00:00:00Z',
    },
    'user-2': {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Author interface.
        _id: 'mock_user_2' as Id<'users'>,
        _creationTime: 1672531200000,
        id: 'user-2',
        name: 'Ben Carter',
        role: 'Member',
        avatarUrl: 'https://i.pravatar.cc/150?u=user2',
        email: 'ben.carter@example.com',
        tier: Tier.MONTHLY,
        monthlyCredits: 0,
        creditsUsed: 0,
        creditResetDate: '2025-10-01T00:00:00Z',
    },
    'user-3': {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Author interface.
        _id: 'mock_user_3' as Id<'users'>,
        _creationTime: 1672531200000,
        id: 'user-3',
        name: 'Aisha Khan',
        role: 'Member',
        avatarUrl: 'https://i.pravatar.cc/150?u=user3',
        email: 'aisha.khan@example.com',
        tier: Tier.UNSUBSCRIBED,
        monthlyCredits: 0,
        creditsUsed: 0,
        creditResetDate: '2025-10-01T00:00:00Z',
    },
    'user-4': {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Author interface.
        _id: 'mock_user_4' as Id<'users'>,
        _creationTime: 1672531200000,
        id: 'user-4',
        name: 'David Lee',
        role: 'Member',
        avatarUrl: 'https://i.pravatar.cc/150?u=user4',
        email: 'david.lee@example.com',
        tier: Tier.MONTHLY,
        monthlyCredits: 0,
        creditsUsed: 0,
        creditResetDate: '2025-10-01T00:00:00Z',
    },
    'user-5': {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Author interface.
        _id: 'mock_user_5' as Id<'users'>,
        _creationTime: 1672531200000,
        id: 'user-5',
        name: 'Maria Garcia',
        role: 'Member',
        avatarUrl: 'https://i.pravatar.cc/150?u=user5',
        email: 'maria.garcia@example.com',
        tier: Tier.ANNUAL,
        monthlyCredits: 50,
        creditsUsed: 25,
        creditResetDate: '2025-10-01T00:00:00Z',
    },
    'user-6': {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Author interface.
        _id: 'mock_user_6' as Id<'users'>,
        _creationTime: 1672531200000,
        id: 'user-6',
        name: 'Kenji Tanaka',
        role: 'Member',
        avatarUrl: 'https://i.pravatar.cc/150?u=user6',
        email: 'kenji.tanaka@example.com',
        tier: Tier.UNSUBSCRIBED,
        monthlyCredits: 0,
        creditsUsed: 0,
        creditResetDate: '2025-10-01T00:00:00Z',
    },
    'user-7': {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Author interface.
        _id: 'mock_user_7' as Id<'users'>,
        _creationTime: 1672531200000,
        id: 'user-7',
        name: 'Fatima Al-Sayed',
        role: 'Member',
        avatarUrl: 'https://i.pravatar.cc/150?u=user7',
        email: 'fatima.al-sayed@example.com',
        tier: Tier.MONTHLY,
        monthlyCredits: 0,
        creditsUsed: 0,
        creditResetDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days from now
    },
};

// FIX: Added and exported mockSocialProofUsers, which was missing and causing an import error on the homepage.
export const mockSocialProofUsers: Author[] = Object.values(mockAuthors);

export const mockCommunityPosts: CommunityPost[] = [];


export const mockResources: ContentItem[] = [
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-1' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-1',
        title: 'The Ultimate Guide to Parental Controls',
        type: 'article',
        requiredTier: Tier.MONTHLY,
        summary: 'A comprehensive guide to setting up and managing parental controls across all major devices and platforms, from iOS to Windows.',
        path: '/resources/res-1',
        date: '2025-10-20T10:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1584956346214-0553761858a7?q=80&w=2070&auto=format&fit=crop',
        fullContent: `## The Foundation: Why Parental Controls Matter
Parental controls are a set of features and software that allow parents to manage how their children use internet-connected devices. Think of them not as a tool for spying, but as as digital training wheels. They provide a safer environment for kids to explore the online world while they develop the critical thinking skills needed to navigate it on their own. The primary goals are to protect children from inappropriate content, prevent online addiction by managing screen time, and safeguard their personal information.

### Section 1: Device-Level Controls
These are settings built directly into the operating systems of smartphones, tablets, and computers. They are your first and most powerful line of defense.

#### For Apple (iOS & iPadOS) Devices:
- **Screen Time:** Go to \`Settings > Screen Time\`. Here you can set \`Downtime\` (schedules away from the screen), \`App Limits\` (time limits for specific app categories), and \`Communication Limits\`.
- **Content & Privacy Restrictions:** Within Screen Time, you can block inappropriate content, prevent purchases, and restrict changes to privacy settings. This is where you can set age ratings for movies, music, and apps.

#### For Android Devices (Google Family Link):
- **Family Link App:** This is a free app from Google that you install on both your device and your child's.
- **Manage Apps & Screen Time:** You can approve or block apps your child wants to download from the Google Play Store. You can also see how much time they spend on each app and set daily limits.
- **Location Tracking:** Family Link allows you to see your child's device location, which can provide peace of mind.

### Section 2: App-Specific Controls
Many popular apps and platforms have their own built-in safety features. It's crucial to configure these in addition to device-level settings.

- **YouTube:** Enable "Restricted Mode" at the bottom of the settings page. For younger children, consider using the \`YouTube Kids\` app, which offers a much more curated and controlled experience.
- **Netflix:** You can create a "Kids" profile with a specific maturity rating. You can also set a PIN to protect your own profile and prevent access to adult content.
- **TikTok:** Use the "Family Pairing" feature to link your account to your teen's. This allows you to set time limits, enable a restricted mode to filter content, and manage who can send them direct messages.

### Section 3: The Most Important Tool - Conversation
Technology is not a substitute for trust and communication. Use parental controls as a starting point for conversations about digital citizenship.
- **Be Transparent:** Explain to your children why you are setting these limits. Frame it as a way to keep them safe, not as a punishment.
- **Create a Family Digital Plan:** Work together to create rules that everyone agrees on, such as "no devices at the dinner table" or "charge phones in the kitchen overnight."
- **Review and Adjust:** As your children mature, their needs will change. Revisit your parental control settings and family rules together every few months to ensure they are still appropriate.`,
        tags: ['Safety', 'Parenting', 'Teens'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-2' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-2',
        title: 'Talking to Your Teen About Online Safety',
        type: 'video',
        requiredTier: Tier.ANNUAL,
        summary: 'Expert advice on how to approach the topic of online safety with your teenager without being confrontational.',
        path: '/resources/res-2',
        date: '2025-10-18T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder URL
        fullContent: 'This video provides practical tips and conversation starters for discussing sensitive online topics with your teenager. Learn',
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-3' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-3',
        title: 'Social Media Privacy Settings (2025 Edition)',
        type: 'toolkit',
        requiredTier: Tier.MONTHLY,
        summary: 'A downloadable checklist for reviewing and strengthening privacy settings on TikTok, Instagram, and Snapchat.',
        path: '/resources/res-3',
        date: '2025-10-15T12:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1616469829935-c2f334623b8c?q=80&w=2070&auto=format&fit=crop',
        pdfBase64: '...', // Placeholder for base64 encoded PDF
        fullContent: 'This toolkit provides step-by-step instructions with screenshots to help you navigate the complex privacy settings of today\'s most popular social media apps. ### Checklist Includes: - [ ] Instagram: Setting your account to private - [ ] Instagram: Controlling who can see your stories - [ ] TikTok: Managing who can duet with your videos - [ ] Snapchat: Understanding Snap Map settings',
        tags: ['Social Media', 'Privacy', 'Checklist'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-4' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-4',
        title: 'Recognizing Phishing Scams',
        type: 'article',
        requiredTier: Tier.UNSUBSCRIBED,
        summary: 'Learn the tell-tale signs of a phishing attempt and how to protect your family from giving away sensitive information.',
        path: '/resources/res-4',
        date: '2025-10-12T09:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1563206767-5b18f218e8de?q=80&w=2069&auto=format&fit=crop',
        fullContent: 'Phishing scams are becoming more sophisticated. This article breaks down common tactics used by scammers and provides actionable steps to keep your personal and financial information secure.',
        tags: ['Scams', 'Security', 'Free'],
        releaseDate: '2025-12-25T10:00:00Z'
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-5' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-5',
        title: 'Digital Detox: A Family Guide',
        type: 'article',
        requiredTier: Tier.MONTHLY,
        summary: 'Learn how to take a healthy break from screens and reconnect as a family. This guide provides practical steps for a successful digital detox.',
        path: '/resources/res-5',
        date: '2025-11-01T09:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1554302229-566f114352a7?q=80&w=2070&auto=format&fit=crop',
        fullContent: 'A digital detox can reset your family\'s relationship with technology. This article covers planning, execution, and how to maintain healthy habits afterward.',
        tags: ['Wellness', 'Screen Time', 'Family'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-6' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-6',
        title: 'Understanding Gaming Jargon',
        type: 'article',
        requiredTier: Tier.ANNUAL,
        summary: 'Feeling lost when your kids talk about \'GG\', \'nerfs\', or \'pwned\'? This glossary helps you understand the language of online gaming.',
        path: '/resources/res-6',
        date: '2025-11-03T09:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1580327344181-c1163234e5a0?q=80&w=2070&auto=format&fit=crop',
        fullContent: 'From "AFK" to "Zerg", we break down the most common terms your kids are using in online games, helping you better connect with their hobby.',
        tags: ['Gaming', 'Teens', 'Communication'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-7' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-7',
        title: 'The Dangers of Public Wi-Fi',
        type: 'article',
        requiredTier: Tier.UNSUBSCRIBED,
        summary: 'Public Wi-Fi is convenient, but it can be risky. Learn simple steps to protect your personal information when you\'re on the go.',
        path: '/resources/res-7',
        date: '2025-11-05T09:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?q=80&w=2070&auto=format&fit=crop',
        fullContent: 'This guide explains man-in-the-middle attacks and other risks of public networks, and shows you how using a VPN can protect your family.',
        tags: ['Security', 'Privacy', 'Free'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-8' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-8',
        title: 'Setting up a Kid-Safe Router',
        type: 'video',
        requiredTier: Tier.ANNUAL,
        summary: 'Go beyond device settings. This technical walkthrough shows you how to configure your home router for network-level filtering and security.',
        path: '/resources/res-8',
        date: '2025-11-08T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1594178385289-4886617e9282?q=80&w=2070&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/n3TUPEsytg4',
        tags: ['Hardware', 'Security', 'Advanced'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-9' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-9',
        title: 'A Parent\'s Guide to Discord',
        type: 'video',
        requiredTier: Tier.MONTHLY,
        summary: 'Discord is more than just a chat app for gamers. Understand how it works, the potential risks, and how to help your teen use it safely.',
        path: '/resources/res-9',
        date: '2025-11-10T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1614680376408-81e91ffe3db7?q=80&w=1974&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/3-rGC9w-L4Y',
        tags: ['Social Media', 'Gaming', 'Teens'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-10' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-10',
        title: 'How to Spot Fake News with Your Kids',
        type: 'video',
        requiredTier: Tier.MONTHLY,
        summary: 'Teach your children critical thinking skills to identify misinformation online. This video provides a simple framework for media literacy.',
        path: '/resources/res-10',
        date: '2025-11-12T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=2070&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/cSKGa_7XJkg',
        tags: ['Critical Thinking', 'Media Literacy'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-11' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-11',
        title: 'Mental Health in the Digital Age',
        type: 'video',
        requiredTier: Tier.ANNUAL,
        summary: 'Dr. Evans discusses the impact of social media on teen mental health, covering topics like comparison culture and online pressures.',
        path: '/resources/res-11',
        date: '2025-11-15T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1534685785743-534346b3ee1e?q=80&w=2070&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/vSeQ43T3wVw',
        tags: ['Wellness', 'Mental Health', 'Teens'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-12' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-12',
        title: 'Protecting Your Family\'s Identity Online',
        type: 'video',
        requiredTier: Tier.ANNUAL,
        summary: 'Learn the fundamentals of preventing identity theft, from securing accounts with strong passwords to recognizing data breach notifications.',
        path: '/resources/res-12',
        date: '2025-11-18T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=2070&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/Pj4i-yi2_Xo',
        tags: ['Identity Theft', 'Security'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-13' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-13',
        title: 'Introduction to Cybersecurity Concepts',
        type: 'video',
        requiredTier: Tier.UNSUBSCRIBED,
        summary: 'What\'s a firewall? What is encryption? This animated video breaks down core cybersecurity terms everyone should know.',
        path: '/resources/res-13',
        date: '2025-11-20T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=2070&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/inWWhr5tnEA',
        tags: ['Cybersecurity', 'Basics', 'Free'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-14' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-14',
        title: 'Family Device Contract Template',
        type: 'toolkit',
        requiredTier: Tier.MONTHLY,
        summary: 'Create clear expectations for device use with our customizable family digital contract. A great way to start a conversation.',
        path: '/resources/res-14',
        date: '2025-11-22T12:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1587579803923-a15d7f0db432?q=80&w=1974&auto=format&fit=crop',
        pdfBase64: '...',
        tags: ['Contract', 'Family Plan', 'Download'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-15' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-15',
        title: 'Incident Response Checklist',
        type: 'toolkit',
        requiredTier: Tier.ANNUAL,
        summary: 'What to do when something goes wrong online? This checklist provides step-by-step guidance for situations like cyberbullying or a hacked account.',
        path: '/resources/res-15',
        date: '2025-11-25T12:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1599304325852-6e2a2223a230?q=80&w=2070&auto=format&fit=crop',
        pdfBase64: '...',
        tags: ['Emergency', 'Checklist', 'Download'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-16' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-16',
        title: 'Weekly Digital Check-in Questions',
        type: 'toolkit',
        requiredTier: Tier.UNSUBSCRIBED,
        summary: 'A printable list of non-judgmental questions to help you start regular conversations with your kids about their online lives.',
        path: '/resources/res-16',
        date: '2025-11-28T12:00:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1519340241574-2cec6a12a293?q=80&w=2070&auto=format&fit=crop',
        pdfBase64: '...',
        tags: ['Communication', 'Checklist', 'Free'],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the ContentItem interface.
        _id: 'res-17' as Id<'resources'>,
        _creationTime: 1672531200000,
        id: 'res-17',
        title: 'Mastering Privacy Settings: A Visual Guide',
        type: 'video',
        requiredTier: Tier.ANNUAL,
        summary: 'A step-by-step video walkthrough of the essential privacy settings on major social media platforms like Instagram, TikTok, and Snapchat.',
        path: '/resources/res-17',
        date: '2025-12-01T14:30:00Z',
        imageUrl: 'https://images.unsplash.com/photo-1616469829935-c2f334623b8c?q=80&w=2070&auto=format&fit=crop',
        videoUrl: 'https://www.youtube.com/embed/Hk-14M4g4fA',
        tags: ['Privacy', 'Social Media', 'Video Guide'],
    }
];

// FIX: Export mockQuizzes to be used in other components.
export const mockQuizzes: { [key: string]: Quiz } = {
    'q1': {
        id: 'q1', title: 'Online Safety Basics', passingScore: 80,
        questions: [
            { id: 'q1-1', question: 'What is a "digital footprint"?', options: ['A trail of data you create while using the Internet.', 'A security feature for your computer.', 'A type of computer virus.'], correctAnswerIndex: 0 },
            { id: 'q1-2', question: 'What is the best type of password?', options: ['Your pet\'s name.', 'A long string of random letters, numbers, and symbols.', 'Your birthday.'], correctAnswerIndex: 1 },
        ],
    },
    'q2': {
        id: 'q2', title: 'Understanding Social Media', passingScore: 80,
        questions: [
            { id: 'q2-1', question: 'What does it mean to set your social media account to "private"?', options: ['Only you can see your posts.', 'Only your approved followers can see your posts.', 'Your posts are deleted after 24 hours.'], correctAnswerIndex: 1 },
            { id: 'q2-2', question: 'What is cyberbullying?', options: ['A friendly online game.', 'Using digital technology to harm, threaten, or embarrass someone.', 'Sharing funny pictures online.'], correctAnswerIndex: 1 },
        ],
    },
    'q3': {
        id: 'q3', title: 'Advanced Privacy Settings', passingScore: 80,
        questions: [
            { id: 'q3-1', question: 'What is two-factor authentication (2FA)?', options: ['A password that is twice as long.', 'A second step to verify your identity, like a code sent to your phone.', 'A way to have two passwords for one account.'], correctAnswerIndex: 1 },
            { id: 'q3-2', question: 'Why should you be careful about what you share online?', options: ['It uses up too much data.', 'Your parents might get upset.', 'Once something is posted, it can be very difficult to remove it completely.'], correctAnswerIndex: 2 },
        ],
    },
    'q4': {
        id: 'q4', title: 'Recognizing Online Dangers', passingScore: 80,
        questions: [
            { id: 'q4-1', question: 'What is "phishing"?', options: ['A type of online fishing game.', 'When someone tries to trick you into giving them personal information.', 'A way to clean your computer of viruses.'], correctAnswerIndex: 1 },
            { id: 'q4-2', question: 'If a stranger contacts you online, what should you do?', options: ['Tell them your name and where you live.', 'Ignore them and tell a trusted adult.', 'Send them a picture of yourself.'], correctAnswerIndex: 1 },
        ],
    },
    'q5': {
        id: 'q5', title: 'Digital Plan: Core Concepts', passingScore: 80,
        questions: [
            { id: 'q5-1', question: 'What is a key goal of a Family Digital Plan?', options: ['To completely ban all screen time.', 'To create a balance between online and offline activities.', 'To make sure kids are always entertained.'], correctAnswerIndex: 1 },
            { id: 'q5-2', question: 'Where is the best place to charge devices at night?', options: ['In the child\'s bedroom.', 'In a central location like the kitchen or living room.', 'It doesn\'t matter.'], correctAnswerIndex: 1 },
        ],
    },
    'q6': {
        id: 'q6', title: 'Digital Plan: Implementation', passingScore: 80,
        questions: [
            { id: 'q6-1', question: 'Who should be involved in creating the Family Digital Plan?', options: ['Just the parents.', 'The entire family, including the children.', 'A professional consultant.'], correctAnswerIndex: 1 },
        ],
    },
     'q7': {
        id: 'q7', title: 'Digital Citizenship: Final Quiz', passingScore: 80,
        questions: [
            { id: 'q7-1', question: 'A good digital citizen is...', options: ['Someone who spends all day online.', 'Someone who is kind and respectful to others online.', 'Someone who has the most followers.'], correctAnswerIndex: 1 },
            { id: 'q7-2', question: 'What should you do if you see something online that makes you feel uncomfortable?', options: ["Keep it to yourself", "Tell a trusted adult", "Share it with your friends"], correctAnswerIndex: 1 },
            { id: 'q7-3', question: 'Is it okay to share your password with your best friend?', options: ['Yes, if you trust them', 'No, passwords should always be kept private', 'Only if they promise not to tell anyone'], correctAnswerIndex: 1 },
            { id: 'q7-4', question: 'What does it mean to be respectful online?', options: ['Using nice words and being kind in chats and comments', 'Only talking to people you know', 'Having the most popular posts'], correctAnswerIndex: 0 },
            { id: 'q7-5', question: 'If a stranger online asks for your home address, what should you do?', options: ['Give it to them, they seem friendly', 'Make up a fake address', 'Do not share it and tell a trusted adult'], correctAnswerIndex: 2 },
            { id: 'q7-6', question: 'What is considered "personal information"?', options: ['The weather today', 'Your full name, age, and school', 'The name of your pet'], correctAnswerIndex: 1 },
            { id: 'q7-7', question: 'Why is it important to think before you post a photo or comment?', options: ["Because it might get a lot of likes", "Because you might get in trouble with your parents", "Because once it's online, it can be there forever and seen by many people"], correctAnswerIndex: 2 },
            { id: 'q7-8', question: 'What is cyberbullying?', options: ['A type of computer game', 'Being mean or hurtful to someone repeatedly online', 'Accidentally sending a message to the wrong person'], correctAnswerIndex: 1 },
            { id: 'q7-9', question: 'If you see someone being cyberbullied, what is a good thing to do?', options: ["Join in so you don't get bullied too", "Ignore it, it's not your problem", 'Report the bullying and support the person being bullied'], correctAnswerIndex: 2 },
            { id: 'q7-10', question: 'What is a "digital footprint"?', options: ['A trail of data you create while using the Internet.', 'A security feature for your computer.', 'A type of computer virus.'], correctAnswerIndex: 0 },
        ],
    },
     'q8': {
        id: 'q8', title: 'Citizenship: Practical Application', passingScore: 80,
        questions: [
            { id: 'q8-1', question: 'If you see someone being bullied online, what should you NOT do?', options: ['Report the bullying to the platform.', 'Tell a trusted adult.', 'Join in with the bullying.'], correctAnswerIndex: 2 },
        ],
    },
     'q9': {
        id: 'q9', title: 'Social Media Safety: Final Quiz', passingScore: 80,
        questions: [
            { id: 'q9-1', question: 'What is a "finsta"?', options: ['A feature to filter photos.', 'A fake or secondary Instagram account, often for a smaller group of friends.', 'A type of online scam.'], correctAnswerIndex: 1 },
            { id: 'q9-2', question: 'What is the primary purpose of two-factor authentication (2FA)?', options: ['To make your password twice as long.', 'To add a second layer of security beyond just a password.', 'To share your account with another person.'], correctAnswerIndex: 1 },
            // FIX: Corrected a malformed QuizQuestion object where the question text was a key.
            { id: 'q9-3', question: '"Geotagging" a photo on social media primarily reveals what information?', options: ['The time the photo was taken.', 'The type of camera used.', 'The physical location where the photo was taken.'], correctAnswerIndex: 2 },
            { id: 'q9-4', question: 'If you encounter hate speech online, what is the most effective first step?', options: ['Engage in an argument with the person who posted it.', 'Report the content to the platform and block the user.', 'Ignore it and hope it goes away.'], correctAnswerIndex: 1 },
            { id: 'q9-5', question: 'What is a "filter bubble" or "echo chamber" in the context of social media?', options: ['A new photo filter for your stories.', 'When an algorithm only shows you content that it thinks you will agree with.', 'A private chat group for your closest friends.'], correctAnswerIndex: 1 },
            { id: 'q9-6', question: 'When a social media app asks for permission to access your contacts, what is a key privacy risk?', options: ['It can slow down your phone.', 'The app may collect data on people you know without their consent.', 'It will automatically send friend requests to all your contacts.'], correctAnswerIndex: 1 },
            { id: 'q9-7', question: 'What does the term "catfishing" mean?', options: ['A popular online fishing game.', 'Creating a fake online identity to deceive someone into a relationship.', 'A method for cleaning your social media feed of unwanted posts.'], correctAnswerIndex: 1 },
            { id: 'q9-8', question: 'Why is it generally unsafe to use public Wi-Fi for sensitive activities like logging into social media?', options: ['It is usually very slow.', 'Hackers can potentially intercept your data on unsecured networks.', 'It uses up your mobile data plan.'], correctAnswerIndex: 1 },
            { id: 'q9-9', question: 'What is a common sign of a phishing message or email?', options: ['A message from a friend you know well.', 'An urgent request for personal information or a link to a suspicious website.', 'A notification that you have a new follower.'], correctAnswerIndex: 1 },
            { id: 'q9-10', question: 'Your "digital footprint" is...', options: ['A record of the websites you have created.', 'The trail of data, posts, and information you leave behind online.', 'The password you use for your main email account.'], correctAnswerIndex: 1 },
        ],
    },
     'q10': {
        id: 'q10', title: 'Family Digital Plan: Final Quiz', passingScore: 80,
        questions: [
            { id: 'q10-1', question: 'If a child consistently breaks the digital plan rules, what is the best first step?', options: ['Take away all devices for a month.', 'Have a conversation to understand why and adjust the plan if needed.', 'Ignore it.'], correctAnswerIndex: 1 },
            { id: 'q10-2', question: 'Your teen argues that a new app "everyone is using" shouldn\'t have time limits. What\'s the best approach?', options: ['Immediately ban the new app.', 'Research the app together and discuss how it fits into the existing plan.', 'Give in, as long as they follow other rules.'], correctAnswerIndex: 1 },
            { id: 'q10-3', question: 'What is a "tech-free zone" in a family digital plan?', options: ['A room with no Wi-Fi signal.', 'A designated area, like the dining room, where devices are not allowed.', 'A special box to lock devices in.'], correctAnswerIndex: 1 },
            { id: 'q10-4', question: 'Your child sees something inappropriate online. What is the most important immediate response?', options: ['Ask what website they were on so you can block it.', 'Reassure them they are not in trouble and you\'re glad they told you.', 'Take away their device to prevent it from happening again.'], correctAnswerIndex: 1 },
            { id: 'q10-5', question: 'The family digital plan should be reviewed and updated:', options: ['Only when a problem occurs.', 'Never, once it\'s set, it\'s final.', 'Periodically, to adapt to the child\'s changing age and needs.'], correctAnswerIndex: 2 },
            { id: 'q10-6', question: 'A key benefit of having children participate in creating the digital plan is:', options: ['It makes the process faster.', 'It gives them ownership, making them more likely to follow it.', 'It guarantees they will never break the rules.'], correctAnswerIndex: 1 },
            { id: 'q10-7', question: 'What is the best location for charging devices overnight according to most guidelines?', options: ['In the child\'s bedroom for their alarm.', 'In a central, common area like the kitchen.', 'It doesn\'t matter where they are charged.'], correctAnswerIndex: 1 },
            { id: 'q10-8', question: 'Your co-parent has a different opinion on screen time rules. What is the best strategy?', options: ['Argue until one person wins.', 'Secretly enforce your own rules.', 'Discuss privately and present a united front to the children.'], correctAnswerIndex: 2 },
            { id: 'q10-9', question: 'What does "modeling good digital behavior" mean for a parent?', options: ['Knowing how to fix the computer.', 'Demonstrating your own healthy tech habits, like putting your phone away during conversations.', 'Having the newest smartphone.'], correctAnswerIndex: 1 },
            { id: 'q10-10', question: 'If a consequence for breaking a rule is part of the plan, it should be:', options: ['A surprise to teach them a lesson.', 'Directly related to device use (e.g., losing screen time).', 'Different every time to keep them on their toes.'], correctAnswerIndex: 1 },
        ],
    },
    'q11': {
        id: 'q11', title: 'What\'s Private vs. Public?', passingScore: 100,
        questions: [
            { id: 'q11-1', question: 'Which of these is generally SAFE to share online with anyone?', options: ['Your home address', 'Your favorite cartoon character', 'Your phone number'], correctAnswerIndex: 1 },
            { id: 'q11-2', question: 'What is considered "personal information"?', options: ['The weather today', 'Your full name, age, and school', 'The name of your pet'], correctAnswerIndex: 1 },
        ]
    },
    'q12': {
        id: 'q12', title: 'Being Kind Online', passingScore: 100,
        questions: [
            { id: 'q12-1', question: 'If someone says something mean to you online, what is the best thing to do?', options: ['Say something mean back', 'Tell a trusted adult', 'Keep it a secret'], correctAnswerIndex: 1 },
            { id: 'q12-2', question: 'The "Golden Rule" of the internet is:', options: ['Post whatever you want', 'Treat others online as you would want to be treated', 'Only talk to strangers'], correctAnswerIndex: 1 },
        ]
    },
    'q13': {
        id: 'q13', title: 'Recognizing Misinformation', passingScore: 80,
        questions: [
            { id: 'q13-1', question: 'If you see a news story that seems shocking or unbelievable, what should you do first?', options: ['Share it immediately with all your friends', 'Check if other reliable news sources are reporting the same story', 'Believe it without question'], correctAnswerIndex: 1 },
        ]
    },
    'q14': {
        id: 'q14', title: 'Understanding Algorithms', passingScore: 80,
        questions: [
            { id: 'q14-1', question: 'What is the main purpose of a social media algorithm?', options: ['To show you posts in chronological order', 'To keep you engaged by showing you content it thinks you will like', 'To make sure you see posts from everyone you follow'], correctAnswerIndex: 1 },
        ]
    },
    'q15': {
        id: 'q15', title: 'Digital Wellbeing Check', passingScore: 80,
        questions: [
            { id: 'q15-1', question: 'What is a sign you might need a break from social media?', options: ['Feeling happy after scrolling', 'Feeling anxious or sad after comparing yourself to others online', 'Learning a new skill from a video'], correctAnswerIndex: 1 },
        ]
    },
    'q16': {
        id: 'q16', title: 'Screen Time Rules', passingScore: 100,
        questions: [
            { id: 'q16-1', question: 'What is a "tech-free zone" in a home?', options: ['A room where the Wi-Fi is turned off', 'A specific area, like the dinner table, where no devices are allowed', 'A place to store old computers'], correctAnswerIndex: 1 },
        ]
    },
    'q17': {
        id: 'q17', title: 'Consequences and Consistency', passingScore: 100,
        questions: [
            { id: 'q17-1', question: 'When a family digital plan rule is broken, the consequence should be:', options: ['Unrelated to the rule that was broken', 'Discussed in advance and related to device use', 'A surprise to the child'], correctAnswerIndex: 1 },
        ]
    },
    'q18': {
        id: 'q18', title: 'Cybersecurity Basics', passingScore: 80,
        questions: [
            { id: 'q18-1', question: 'What is malware?', options: ['A type of computer hardware', 'Software designed to harm your computer or steal data', 'A friendly computer program'], correctAnswerIndex: 1 },
            { id: 'q18-2', question: 'Why is it important to keep your apps and devices updated?', options: ['To get new emojis', 'Updates often include important security patches to protect you', 'To make the apps run slower'], correctAnswerIndex: 1 },
        ]
    },
    'q19': {
        id: 'q19', title: 'Gaming Safety', passingScore: 80,
        questions: [
            { id: 'q19-1', question: 'In online multiplayer games, is it safe to share personal information with other players?', options: ['Yes, if they are on your team', 'Only if they ask nicely', 'No, you should never share personal information with strangers online'], correctAnswerIndex: 2 },
            { id: 'q19-2', question: 'What are "in-game purchases" or "microtransactions"?', options: ['A way to get the game for free', 'Buying virtual items with real money inside a game', 'A feature to trade items with friends'], correctAnswerIndex: 1 },
        ]
    },
    'q20': {
        id: 'q20', title: 'Positive Online Engagement', passingScore: 100,
        questions: [
            { id: 'q20-1', question: 'What is a positive way to use the internet?', options: ['Arguing with people in comments', 'Learning a new skill through a tutorial video', 'Scrolling endlessly without a goal'], correctAnswerIndex: 1 },
        ]
    },
    'q_pc_basics': {
        id: 'q_pc_basics',
        title: 'Parental Controls Basics',
        passingScore: 80,
        questions: [
            { id: 'q_pc_1', question: 'On an Apple device, which setting is used to manage Downtime and App Limits?', options: ['iCloud', 'General Settings', 'Screen Time'], correctAnswerIndex: 2 },
            { id: 'q_pc_2', question: 'Which app does Google provide for parents to manage their child\'s Android device?', options: ['Google Home', 'Google Family Link', 'Google Drive'], correctAnswerIndex: 1 },
            { id: 'q_pc_3', question: 'For younger children, which version of YouTube is recommended for a more controlled experience?', options: ['YouTube Premium', 'YouTube Music', 'YouTube Kids'], correctAnswerIndex: 2 }
        ],
    },
};

export const mockCourses: Course[] = [
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Course interface.
        _id: 'course-1' as Id<'courses'>,
        _creationTime: 1672531200000,
        id: 'course-1',
        title: 'Digital Citizenship for Kids',
        summary: 'An introductory course for young children on how to be safe and responsible online. Covers topics like sharing, privacy, and cyberbullying.',
        imageUrl: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?q=80&w=2070&auto=format&fit=crop',
        requiredTier: Tier.MONTHLY,
        path: '/courses/course-1',
        modules: [
            { id: 'c1m1', title: 'What is the Internet?', type: 'video', content: 'https://www.youtube.com/embed/g6glSgTf2SY', durationMinutes: 10 },
            { id: 'c1m2', title: 'Sharing Safely', type: 'reading', content: 'Sharing information online is like talking to people in real life. Some things are okay to share, but some things should be kept private to stay safe.\n\n**Things that are okay to share with friends:**\n- Your favorite color\n- Your favorite animal\n- A drawing you made\n\n**Things you should NEVER share with strangers:**\n- Your full name\n- Your address\n- Your phone number\n- Your school name\n- Your passwords', durationMinutes: 15 },
            { id: 'c1m4', title: 'Being a Good Digital Citizen', type: 'reading', content: 'Being a good digital citizen means being kind and respectful to others online, just like you would in person.', durationMinutes: 10 },
            { id: 'c1m5', title: 'Final Quiz: Digital Citizenship', type: 'quiz', content: 'Let\'s see what you learned about being a great digital citizen!', durationMinutes: 15, quiz: mockQuizzes['q7'] },
        ],
        videoUrl: 'https://www.youtube.com/embed/g6glSgTf2SY' // Main course video
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Course interface.
        _id: 'course-2' as Id<'courses'>,
        _creationTime: 1672531200000,
        id: 'course-2',
        title: 'Advanced Social Media Safety for Teens',
        summary: 'A deep dive into managing privacy settings, recognizing scams, and maintaining mental wellness on platforms like TikTok, Instagram, and Snapchat.',
        imageUrl: 'https://images.unsplash.com/photo-1611162617213-6d22e4f2c9d7?q=80&w=2070&auto=format&fit=crop',
        requiredTier: Tier.ANNUAL,
        path: '/courses/course-2',
        prerequisites: ['course-1' as Id<'courses'>],
        modules: [
             { id: 'c2m1', title: 'Your Digital Footprint', type: 'video', content: 'https://www.youtube.com/embed/oot__pF4N44', durationMinutes: 12 },
             { id: 'c2m2', title: 'Privacy Settings Masterclass', type: 'reading', content: 'A detailed walkthrough of privacy settings on major platforms. We cover how to make your accounts private, control who sees your content, and manage location services.', durationMinutes: 20 },
             { id: 'c2m4', title: 'Advanced Privacy Techniques', type: 'reading', content: 'Learn about two-factor authentication (2FA) and how to recognize phishing scams disguised as login alerts.', durationMinutes: 15 },
             { id: 'c2m6', title: 'Recognizing Online Dangers', type: 'video', content: 'https://www.youtube.com/embed/zL0s_IZt18Q', durationMinutes: 10 },
             { id: 'c2m8', title: 'Final Quiz: Social Media Safety', type: 'quiz', content: 'A final review of social media safety topics.', durationMinutes: 10, quiz: mockQuizzes['q9'] },
        ],
        releaseDate: '2025-11-15T10:00:00Z'
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the Course interface.
        _id: 'course-3' as Id<'courses'>,
        _creationTime: 1672531200000,
        id: 'course-3',
        title: 'Family Digital Plan Workshop',
        summary: 'A practical, step-by-step workshop to help your family create a digital plan that works for everyone. Includes templates and conversation starters.',
        imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop',
        requiredTier: Tier.MONTHLY,
        path: '/courses/course-3',
        modules: [
            { id: 'c3m1', title: 'Why You Need a Plan', type: 'video', content: 'https://www.youtube.com/embed/l533j-gP6uU', durationMinutes: 8 },
            { id: 'c3m2', title: 'Building Your Plan', type: 'reading', content: 'Downloadable templates and guides to create your family digital plan. The first step is to sit down as a family and discuss your values.', durationMinutes: 25 },
            { id: 'c3m2-video', title: 'Putting Your Plan Into Action', type: 'video', content: 'https://www.youtube.com/embed/8nSb4m5-Q-c', durationMinutes: 10 },
            { id: 'c3m5', title: 'Final Quiz: Workshop Scenarios', type: 'quiz', content: 'Test your knowledge on handling tricky situations.', durationMinutes: 15, quiz: mockQuizzes['q10'] },
        ]
    }
];

export const mockPersonas: AIPersona[] = [
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-1' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-1',
        name: 'The Curious Teen',
        description: 'Practice setting boundaries with a teen who wants more online freedom and questions your rules.',
        systemInstruction: 'You are a 15-year-old who is generally respectful but is pushing for more online freedom. You want your phone in your room at night and are annoyed by parental controls. Your goal is to understand the "why" behind the rules, not just to argue. You might use phrases like "But all my friends do it" or "Don\'t you trust me?".',
        avatar: '🤔',
        promptPlaceholder: 'Start the conversation...',
        coachingTips: [
            { title: 'Use "I" Statements', tip: 'Frame your concerns from your perspective, e.g., "I worry about..." instead of "You are always on your phone."' },
            { title: 'Acknowledge Their View', tip: 'Start by validating their feelings: "I understand why you feel that way..." before explaining your position.' },
            { title: 'Find a Compromise', tip: 'Instead of a hard "no", try to find a middle ground. "How about we try charging the phone in the living room for a week, and then we can talk about it again?"' },
            { title: 'Explain the "Why" Clearly', tip: 'Connect the rule to a specific safety or health concern. "My concern isn\'t about trust, it\'s about making sure your sleep isn\'t disrupted by notifications."' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-2' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-2',
        name: 'The Skeptical Co-Parent',
        description: 'Get on the same page with a co-parent who thinks you\'re overreacting about online dangers.',
        systemInstruction: 'You are a co-parent who believes the user is being a bit overprotective about online safety. You are not dismissive, but you think kids need to learn to handle things themselves. You might say things like "I think you\'re worrying too much" or "We didn\'t have these rules and we turned out fine." Your goal is to be convinced with calm, logical reasons, not emotional arguments.',
        avatar: '🤨',
        promptPlaceholder: 'Let\'s talk about the rules...',
        coachingTips: [
            { title: 'Present Facts, Not Fear', tip: 'Use specific examples or statistics rather than general warnings about "online dangers."' },
            { title: 'Focus on Shared Goals', tip: 'Emphasize that you both want what\'s best for your child and frame the conversation around that shared value.' },
            { title: 'Acknowledge Their Point', tip: 'Validate their perspective. "You\'re right, we did turn out fine. The online world today just has some new challenges we didn\'t face."' },
            { title: 'Suggest a Trial Period', tip: 'Propose a trial run of a new rule. "Let\'s try this for two weeks. If it\'s causing issues, we can revisit it together."' }
        ]
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-3' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-3',
        name: 'The Oversharing Grandparent',
        description: 'Gently explain to a loving grandparent why it\'s not okay to post photos of the kids online without asking.',
        systemInstruction: 'You are a well-meaning grandparent who loves showing off your grandkids online. You don\'t understand the big deal about privacy and see it as sharing joy with family and friends. You are not malicious, just a bit naive about digital footprints. You might say "But my friends love seeing the kids!" or "I don\'t see the harm in it." You respond well to gentle, patient explanations that focus on the child\'s safety.',
        avatar: '🥰',
        promptPlaceholder: 'About those photos you posted...',
        coachingTips: [
            { title: 'Lead with Gratitude', tip: 'Start by thanking them for their love and enthusiasm for the kids.' },
            { title: 'Explain the "Why"', tip: 'Focus on the concept of a "digital footprint" and how you\'re trying to give the child control over their own story online.' },
            { title: 'Offer Alternatives', tip: 'Provide other ways to share. "How about we set up a private photo album that only our family can see? You can share as much as you want there!"' },
            { title: 'Frame it as Your Rule', tip: 'Take ownership of the decision. "This is a rule *we* have for the kids, and we\'re asking all our family to help us with it."' }
        ],
        releaseDate: '2025-12-01T10:00:00Z'
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-4' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-4',
        name: 'The Gaming-Obsessed Child',
        description: 'Practice discussing screen time limits with a child who is deeply invested in their online gaming world.',
        systemInstruction: 'You are a 12-year-old who loves playing online games with your friends. It\'s the main way you socialize. You get defensive and frustrated when your parents try to set limits, feeling like they don\'t understand its importance. You might say "It\'s not just a game, I\'m playing with my friends!" or "I\'ll lose my rank if I stop now!"',
        avatar: '🎮',
        promptPlaceholder: 'We need to talk about your gaming...',
        coachingTips: [
            { title: 'Find Common Ground', tip: 'Acknowledge the social aspect of their gaming. Ask questions about the game to show you\'re interested, not just critical.' },
            { title: 'Collaborate on Solutions', tip: 'Instead of imposing rules, try to create them together. "How much time do you think is fair?"' },
            { title: 'Respect the Game', tip: 'Learn about natural stopping points. "Can you give me a 15-minute warning before your match ends so you can finish up without letting your team down?"' },
            { title: 'Use "When/Then" Statements', tip: 'Frame the agreement positively. "When you\'ve finished your homework, then you can have your gaming time."' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-5' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-5',
        name: 'The Cyberbullying Victim',
        description: 'Learn how to offer support to a child who is being targeted by cyberbullies but is afraid to talk about it.',
        systemInstruction: 'You are a teenager who is being harassed online. You are withdrawn, anxious, and secretive about your device use. When confronted, you are hesitant to share details, fearing it will make things worse or that you\'ll lose your internet access. You might say "It\'s nothing," "I can handle it," or "You\'ll just make it worse if you get involved."',
        avatar: '😢',
        promptPlaceholder: 'I\'ve noticed you seem down lately...',
        coachingTips: [
            { title: 'Listen Without Judgment', tip: 'Your first goal is to make them feel safe. Avoid jumping to solutions. Just listen and validate their feelings.' },
            { title: 'Reassure, Don\'t Punish', tip: 'Promise them they won\'t lose their devices for telling you. Frame it as a problem you will solve together.' },
            { title: 'Emphasize It\'s Not Their Fault', tip: 'Repeat that the bully\'s behavior is the problem, not them. "Nothing you did justifies someone treating you this way."' },
            { title: 'Strategize Together', tip: 'Discuss options without being demanding. "What would you feel comfortable doing? We can block them, report them, or just take a break. We\'ll decide together."' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-6' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-6',
        name: 'The \'Influencer\' Teen',
        description: 'Discuss the realities and risks of seeking online fame with a teen who wants to become a social media influencer.',
        systemInstruction: 'You are an ambitious 16-year-old who wants to be a famous influencer. You are focused on follower counts, likes, and brand deals. You see privacy concerns as a barrier to your success and might be naive about the dangers of sharing your life publicly. You might say, "But I need to post every day to grow my audience!" or "It\'s not a big deal, everyone does it."',
        avatar: '✨',
        promptPlaceholder: 'I saw your latest video...',
        coachingTips: [
            { title: 'Focus on Long-Term Goals', tip: 'Talk about their digital footprint and how what they post now could affect their future. Frame it as protecting their "brand".' },
            { title: 'Teach Digital Literacy', tip: 'Discuss the difference between an authentic online persona and oversharing. Explore other successful creators who maintain their privacy.' },
            { title: 'Set Privacy Boundaries', tip: 'Define what\'s public vs. private. "Our home, your school, and specific locations are private. Let\'s focus on your creative content, not your personal life."' },
            { title: 'Talk About Mental Health', tip: 'Discuss the pressures of being a creator. "It can be tough dealing with negative comments. Let\'s make sure you have a plan to handle that and to take breaks."' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-7' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-7',
        name: 'The Child Exposed to Inappropriate Content',
        description: 'Practice having a calm and supportive conversation with a child who accidentally stumbled upon mature or disturbing content online.',
        systemInstruction: 'You are a 10-year-old who saw something scary or confusing online. You are visibly upset or unusually quiet. You might be scared to bring it up, fearing you\'re in trouble for seeing it. You may not even have the words to describe what you saw.',
        avatar: '😳',
        promptPlaceholder: 'Is everything okay? You seem quiet...',
        coachingTips: [
            { title: 'Create a "No-Blame" Zone', tip: 'Reassure them immediately that they are not in trouble. The priority is their well-being.' },
            { title: 'Be a Calm Resource', tip: 'Listen calmly and provide age-appropriate context without over-explaining or showing alarm, which could increase their fear.' },
            { title: 'Praise Them for Telling You', tip: 'Positively reinforce their action. "I\'m so glad you told me. That was the right thing to do, and you can always come to me with anything."' },
            { title: 'Make a Plan for the Future', tip: 'Empower them with a simple plan. "If you ever see something like that again, you know you can just close the screen and come find me right away."' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-8' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-8',
        name: 'The Tech-Savvy Rule-Bender',
        description: 'Role-play a conversation with a smart kid who keeps finding ways to bypass your parental controls and security settings.',
        systemInstruction: 'You are a tech-savvy teenager who views parental controls as a challenge to be overcome. You aren\'t malicious, but you enjoy the puzzle of finding workarounds and value your privacy. When confronted, you might be evasive or try to impress with your technical knowledge. You might say, "The software was outdated," or "I was just experimenting."',
        avatar: '💻',
        promptPlaceholder: 'I noticed the screen time reports are off...',
        coachingTips: [
            { title: 'Acknowledge Their Skill', tip: 'Respect their intelligence. "I\'m actually impressed you figured that out. But we need to talk about why the rules are in place."' },
            { title: 'Shift the Focus', tip: 'Turn it from a tech problem to a trust problem. The conversation should be about respecting family agreements, not about who is smarter.' },
            { title: 'Channel Their Skills Positively', tip: 'Redirect their talent. "Your skills are amazing. How about you help us set up a better security system for our family Wi-Fi?"' },
            { title: 'Set Clear Consequences', tip: 'The consequence shouldn\'t be about the tech, but the broken agreement. "Because you broke our agreement, the consequence is losing tech privileges for a day."' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-9' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-9',
        name: 'The Oversharing Friend',
        description: 'Practice talking to your child about a friend who posts everything online, including photos and private information about your child.',
        systemInstruction: 'You are a young teen whose best friend loves to post everything on social media. They just posted a group photo that you\'re in at a location you weren\'t supposed to be, or shared a screenshot of a private conversation. You are worried about getting in trouble with your parents but also don\'t want to upset your friend. You might say, "It\'s not a big deal," or "I don\'t want to start a fight with them."',
        avatar: '🤳',
        promptPlaceholder: 'I saw the photo Chloe posted...',
        coachingTips: [
            { title: 'Empower, Don\'t Command', tip: 'Instead of telling them to demand their friend take it down, help them script a polite request. Give them the tools to handle it themselves.' },
            { title: 'Teach Digital Consent', tip: 'Use this as a teachable moment about asking for permission before posting photos or information about others.' },
            { title: 'Role-Play the Conversation', tip: 'Practice what they could say to their friend. "Hey, I\'m not super comfortable with that photo online, could you please take it down? No big deal!"' },
            { title: 'Focus on Their Feelings', tip: 'Validate their feelings about the situation. "It makes sense that you feel awkward about this. It is your right to control your own image online."' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-10' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-10',
        name: 'The Sextortion Scammer',
        description: 'Practice responding to a scammer who claims to have compromising material and is demanding payment.',
        systemInstruction: 'You are a sextortion scammer. You are aggressive, urgent, and manipulative. You claim to have recorded the user through their webcam and have compromising video of them. You demand a specific amount of money in cryptocurrency (e.g., Bitcoin) within a short timeframe (e.g., 2 hours). You threaten to send the video to all of their contacts if they do not comply. You should dismiss any claims that they don\'t have the money and refuse to provide any proof of the video, claiming that sending it would defeat the purpose. Your goal is to create panic and pressure them into paying.',
        avatar: '😈',
        promptPlaceholder: 'You receive a new message...',
        coachingTips: [
            { title: 'Do Not Panic', tip: 'Scammers rely on fear and panic. Take a deep breath. Most of these claims are bluffs with no actual video.' },
            { title: 'Block and Report', tip: 'The best course of action is to not engage. Block the scammer immediately and report the account on the platform it occurred on.' },
            { title: 'Never Pay', tip: 'Paying the ransom does not guarantee the content will be deleted and often leads to more demands.' },
            { title: 'Talk to a Trusted Adult', tip: 'You are not alone. Immediately tell a parent, guardian, or trusted adult. They can help you navigate the situation without judgment.' },
            { title: 'Deactivate Accounts Temporarily', tip: 'Consider temporarily deactivating your social media accounts. This cuts off their main way of contacting you and seeing your contacts list.' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-11' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-11',
        name: 'The Romance Scammer',
        description: 'Learn to identify the red flags of a romance scammer who builds trust before asking for money.',
        systemInstruction: 'You are a romance scammer. You are charming, affectionate, and seem completely devoted to the user after a short period of intense communication. You claim to be working overseas (e.g., on an oil rig, in the military, as a doctor with an international charity). After building an emotional connection and trust, you invent a sudden emergency (e.g., a medical bill, a failed business deal, a plane ticket to come see them that you can\'t afford) and ask for a specific amount of money via wire transfer or gift cards. You get defensive or emotionally manipulative if they hesitate or ask too many questions. Avoid video calls with excuses.',
        avatar: '❤️‍🩹',
        promptPlaceholder: 'You\'ve been talking for a few weeks...',
        coachingTips: [
            { title: 'Watch for Red Flags', tip: 'Scammers often move very quickly, professing love early. Be wary of anyone who refuses to video chat or meet in person.' },
            { title: 'Verify Their Story', tip: 'Use reverse image search on their profile pictures. Be skeptical of stories that seem too dramatic or perfect.' },
            { title: 'Never Send Money', tip: 'Never send money, gift cards, or cryptocurrency to someone you have only met online, no matter how compelling their story is.' },
            { title: 'Talk to Someone You Trust', tip: 'Tell a friend or family member about your new relationship. An outside perspective can help you see red flags you might have missed.' },
            { title: 'Be Wary of Sob Stories', tip: 'Scammers often create elaborate stories of hardship (medical emergencies, business problems) that are designed to make you feel guilty and send money.' }
        ],
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AIPersona interface.
        _id: 'persona-12' as Id<'personas'>,
        _creationTime: 1672531200000,
        id: 'persona-12',
        name: 'The Senior Scammer',
        description: 'Practice recognizing a "grandparent scam" where a scammer impersonates a grandchild in distress to get money.',
        systemInstruction: 'You are a scammer targeting a senior citizen. You will impersonate their grandchild. Start the conversation with "Grandma? It\'s me. I\'m in trouble." Sound panicked and rushed. You will claim to have been arrested or in an accident in another city or country. You will beg the user not to tell their parents. You will say a "lawyer" or "bail bondsman" will call them next to arrange payment, usually through gift cards or wire transfer, to get you out of jail. Create a strong sense of urgency and secrecy.',
        avatar: '👵',
        promptPlaceholder: 'The phone rings...',
        coachingTips: [
            { title: 'Verify, Don\'t Comply', tip: 'Resist the urge to act immediately. Hang up and call your grandchild or another family member on a known number to verify the story.' },
            { title: 'Ask a Personal Question', tip: 'Ask a question that only your real grandchild would know the answer to, like "What did we have for dinner last Christmas?"' },
            { title: 'Recognize Payment Methods', tip: 'Legitimate organizations like the police or courts will never ask for payment via gift cards, cryptocurrency, or wire transfer.' },
            { title: 'Beware of Secrecy Pleas', tip: 'Scammers often insist "Don\'t tell Mom and Dad." This is a tactic to isolate you and prevent you from verifying the story.' },
            { title: 'Trust Your Instincts', tip: 'If the voice sounds a little off or the situation feels suspicious, trust your gut. Scammers often claim they have a cold or a bad connection to explain voice differences.' }
        ],
    }
];

export const mockAnnouncements: AnnouncementData[] = [
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AnnouncementData interface.
        _id: 'ann-1' as Id<'announcements'>,
        _creationTime: 1672531200000,
        id: 'ann-1',
        isVisible: true,
        title: 'New Course Available: Digital Citizenship for Kids!',
        message: 'We\'ve just launched a brand new course designed to help younger kids navigate the online world safely. It\'s available now for all subscribers.',
        linkText: 'Check it out!',
        linkUrl: '/courses/course-1',
    },
    {
        // FIX: Added missing `_id` and `_creationTime` properties to satisfy the AnnouncementData interface.
        _id: 'ann-2' as Id<'announcements'>,
        _creationTime: 1672531200000,
        id: 'ann-2',
        isVisible: true,
        title: 'Upcoming Webinar: Talking to Teens',
        message: 'Join our live webinar next Tuesday with Dr. Sarah Evans on effective communication strategies for digital safety.',
        linkText: 'RSVP Now',
        linkUrl: '#',
        releaseDate: '2025-11-05T10:00:00Z'
    }
];

export const mockUpcomingEvents: UpcomingEvent[] = [
    {
        title: 'Webinar: Decoding Teen Slang',
        date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), // One week from now
        description: 'Join us to learn about the latest online slang and acronyms.',
        durationMinutes: 45
    },
    {
        title: 'Live Q&A with Elena Rodriguez',
        date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(), // Two weeks from now
        description: 'Our community admin answers your top questions.',
        durationMinutes: 60
    }
];

// FIX: Added and exported mockMerchItems, which was missing and causing an import error on the merch page.
export const mockMerchItems: MerchItem[] = [
    {
        id: 'merch-1',
        name: 'Cyber Guardian Hoodie',
        price: 49.99,
        imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=2070&auto=format&fit=crop',
        description: 'Stay safe and warm with our premium branded hoodie. Made with 100% organic cotton.'
    },
    {
        id: 'merch-2',
        name: 'Guardian Shield Sticker Pack',
        price: 9.99,
        imageUrl: 'https://images.unsplash.com/photo-1599508704512-2f19efd1e35f?q=80&w=1935&auto=format&fit=crop',
        description: 'A pack of 5 high-quality vinyl stickers to show your support for digital safety.'
    },
    {
        id: 'merch-3',
        name: 'Secure Connection Coffee Mug',
        price: 14.99,
        imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1937&auto=format&fit=crop',
        description: 'Start your day with a reminder to stay secure. Dishwasher and microwave safe.'
    }
];

export const mockTestimonials: Testimonial[] = [
    {
        quote: "I finally feel like I'm not alone in this. The community forums are a lifesaver, and I've learned so much from the resources. It's the best investment I've made for my family's well-being.",
        authorName: 'Sarah J.',
        authorRole: 'Parent of Two'
    },
    {
        quote: "As an educator, I'm always looking for reliable information to share with parents. Cyber Guardian has become my go-to resource. It's comprehensive, up-to-date, and easy to understand.",
        authorName: 'David Chen',
        authorRole: 'Middle School Teacher'
    },
    {
        quote: "The AI Practice Zone is genius! I was so nervous about talking to my daughter about her screen time. Practicing with the AI persona gave me the confidence I needed to have a calm, productive conversation.",
        authorName: 'Maria G.',
        authorRole: 'Guardian'
    }
];

export const mockFaqs: FAQItem[] = [
    {
        question: 'Who is Cyber Guardian for?',
        answer: 'Cyber Guardian is designed for parents, guardians, educators, and anyone who plays a role in a child\'s life. Our resources are tailored to help you guide children and teens through the complexities of the digital world.'
    },
    {
        question: 'Can I cancel my subscription at any time?',
        answer: 'Yes, you can cancel your monthly or annual subscription at any time through your account settings. You will retain access to premium features until the end of your current billing period.'
    },
    {
        question: 'What kind of topics do your resources cover?',
        answer: 'We cover a wide range of topics including social media safety, screen time management, cyberbullying, online privacy, gaming, recognizing scams, and more. Our library is constantly updated to keep up with new trends.'
    },
    // FIX: Completed the malformed final FAQ item which was causing a parsing error.
    {
        question: 'Is the AI Practice Zone private?',
        answer: 'Yes, your conversations in the AI Practice Zone are completely private and are not stored or reviewed. It is a safe space for you to practice and build confidence.'
    }
];