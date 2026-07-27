import React from 'react';

export type Id<T extends string> = string;

export enum Tier {
  UNSUBSCRIBED = 'Unsubscribed',
  MONTHLY = 'Monthly',
  ANNUAL = 'Annual',
}

export enum Page {
  TermsOfService = 'Terms of Service',
  PrivacyPolicy = 'Privacy Policy',
  CookiePolicy = 'Cookie Policy',
  RefundPolicy = 'Refund Policy',
  Merch = 'Merch',
  Contact = 'Contact',
  EEA = 'EEA',
  CCPA = 'CCPA',
}

export interface Plan {
  name: Tier;
  price: number;
  priceDisplay: string;
  billingCycle: string;
  billingInfo: string;
  features: string[];
  isMostPopular: boolean;
  ctaText: string;
  badge?: string;
}

export interface ContentItem {
    _id: Id<'resources'>;
    _creationTime: number;
    title: string;
    type: 'article' | 'video' | 'toolkit' | 'interactive';
    requiredTier: Tier;
    summary: string;
    fullContent?: string;
    imageUrl?: string;
    videoUrl?: string;
    pdfBase64?: string;
    tags?: string[];
    releaseDate?: string; // ISO 8601 date-time string
    // Deprecated fields from mock data
    id?: string;
    path?: string;
    date?: string;
}

export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correctAnswerIndex: number;
}

export interface Quiz {
    id: string;
    title: string;
    questions: QuizQuestion[];
    passingScore: number; // Percentage
}

export interface CourseModule {
    id: string;
    title: string;
    type: 'video' | 'reading' | 'quiz';
    content: string; // YouTube embed URL for video, markdown text for reading
    durationMinutes: number;
    quiz?: Quiz;
}

export interface Course {
    _id: Id<'courses'>;
    _creationTime: number;
    title: string;
    summary: string;
    imageUrl: string;
    requiredTier: Tier;
    modules: CourseModule[];
    releaseDate?: string; // ISO 8601 date-time string
    videoUrl?: string;
    prerequisites?: Id<'courses'>[];
    // Deprecated fields from mock data
    id?: string;
    path?: string;
}

export interface CourseProgress {
    _id: Id<'courseProgress'>;
    _creationTime: number;
    userId: Id<'users'>;
    courseId: Id<'courses'>;
    completedModules: string[];
    quizScores: Record<string, number>;
    certificateEarned: boolean;
    completionDate: string | null; // ISO 8601 date-time string
}

export interface UpcomingEvent {
  title: string;
  date: string; // ISO 8601 date string
  description: string;
  durationMinutes: number;
}


// --- COMMUNITY TYPES ---
export interface Author {
    _id: Id<'users'>;
    _creationTime: number;
    name?: string;
    email?: string;
    tier: Tier;
    role: 'Admin' | 'Member';
    avatarUrl?: string;
    monthlyCredits?: number;
    creditsUsed?: number;
    creditResetDate?: string; // ISO string
    // Deprecated field from mock data
    id?: string;
    
    // New Family & Gamification features
    familyName?: string;
    streakCount?: number;
    lastCheckedIn?: string | null;
    routerChecklist?: Record<string, boolean>;
    mediaChecklist?: Record<string, boolean>;
    passwordChecklist?: Record<string, boolean>;
    quizCompleted?: boolean;
    securityIndex?: number;
    agreedToGuidelines?: boolean;
}

export interface Comment {
    id: string;
    author: Author;
    timestamp: number;
    textContent: string;
}

export interface PollOption {
    id: string;
    text: string;
    voterIds: Id<'users'>[];
}

export interface Poll {
    question: string;
    options: PollOption[];
}

export interface CommunityPost {
    _id: Id<'posts'>;
    _creationTime: number;
    author: Author; // This will be a joined author document
    authorId: Id<'users'>;
    textContent: string;
    imageUrl?: string;
    videoUrl?: string;
    poll?: Poll;
    reactions: Record<string, Id<'users'>[]>;
    comments: Comment[];
    releaseDate?: string; // ISO 8601 date-time string
    // Deprecated field
    id?: string;
    timestamp?: number;
    imageBase64?: string;
    videoBase64?: string;
}

// --- MESSAGING TYPES ---
export interface DirectMessage {
    id: string;
    senderId: string;
    text: string;
    timestamp: number;
}

export interface Conversation {
    id: string;
    participantIds: string[];
    participants: { id: string, name: string }[];
    messages: DirectMessage[];
}

// --- AI PERSONA TYPES ---
export interface AIPersona {
    _id: Id<'personas'>;
    _creationTime: number;
    name: string;
    description: string;
    systemInstruction: string;
    avatar: string;
    promptPlaceholder: string;
    coachingTips: {
        title: string;
        tip: string;
    }[];
    releaseDate?: string; // ISO 8601 date-time string
    // Deprecated field
    id?: string;
}

export interface AIChatMessage {
    id:string;
    role: 'user' | 'model';
    text: string;
}

// --- HOMEPAGE TYPES ---
export interface Testimonial {
    quote: string;
    authorName: string;
    authorRole: string;
}

export interface FAQItem {
    question: string;
    answer: string;
}

// --- E-COMMERCE TYPES ---
export interface MerchItem {
    id: string;
    name: string;
    price: number;
    imageUrl: string;
    description: string;
}

// --- SITE-WIDE TYPES ---
export interface AnnouncementData {
    _id: Id<'announcements'>;
    _creationTime: number;
    isVisible: boolean;
    title: string;
    message: string;
    linkText: string;
    linkUrl: string;
    releaseDate?: string; // ISO 8601 date-time string
    // Deprecated field
    id?: string;
}