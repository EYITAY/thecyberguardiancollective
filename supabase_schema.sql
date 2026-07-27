-- Supabase SQL Schema for The Cyber Guardian Collective
-- Run these statements inside your Supabase project's SQL Editor to create the tables.

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    _id TEXT PRIMARY KEY,
    _creation_time BIGINT,
    name TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'Member',
    tier TEXT DEFAULT 'Unsubscribed',
    avatar_url TEXT,
    monthly_credits INTEGER DEFAULT 0,
    credits_used INTEGER DEFAULT 0,
    password_hash TEXT NOT NULL,
    
    -- New Family and Gamification Additions
    family_name TEXT DEFAULT '',
    streak_count INTEGER DEFAULT 3,
    last_checked_in TEXT DEFAULT NULL,
    router_checklist JSONB DEFAULT '{}'::jsonb,
    media_checklist JSONB DEFAULT '{}'::jsonb,
    password_checklist JSONB DEFAULT '{}'::jsonb,
    quiz_completed BOOLEAN DEFAULT FALSE,
    security_index INTEGER DEFAULT 0,
    agreed_to_guidelines BOOLEAN DEFAULT FALSE
);

-- 2. Resources Table
CREATE TABLE IF NOT EXISTS resources (
    _id TEXT PRIMARY KEY,
    _creation_time BIGINT,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    required_tier TEXT NOT NULL,
    summary TEXT,
    full_content TEXT,
    image_url TEXT,
    video_url TEXT,
    pdf_base64 TEXT,
    tags TEXT[] DEFAULT '{}',
    release_date TEXT
);

-- 3. Courses Table
CREATE TABLE IF NOT EXISTS courses (
    _id TEXT PRIMARY KEY,
    _creation_time BIGINT,
    title TEXT NOT NULL,
    summary TEXT,
    image_url TEXT,
    required_tier TEXT NOT NULL,
    modules JSONB DEFAULT '[]'::jsonb,
    release_date TEXT,
    video_url TEXT,
    prerequisites TEXT[] DEFAULT '{}'
);

-- 4. AI Personas Table
CREATE TABLE IF NOT EXISTS personas (
    _id TEXT PRIMARY KEY,
    _creation_time BIGINT,
    name TEXT NOT NULL,
    description TEXT,
    system_instruction TEXT,
    avatar TEXT,
    prompt_placeholder TEXT,
    coaching_tips JSONB DEFAULT '[]'::jsonb,
    release_date TEXT
);

-- 5. Announcements Table
CREATE TABLE IF NOT EXISTS announcements (
    _id TEXT PRIMARY KEY,
    _creation_time BIGINT,
    is_visible BOOLEAN DEFAULT TRUE,
    title TEXT NOT NULL,
    message TEXT,
    link_text TEXT,
    link_url TEXT,
    release_date TEXT
);

-- 6. Posts Table (Community Feed)
CREATE TABLE IF NOT EXISTS posts (
    _id TEXT PRIMARY KEY,
    _creation_time BIGINT,
    author JSONB NOT NULL,
    author_id TEXT NOT NULL,
    text_content TEXT,
    image_url TEXT,
    video_url TEXT,
    poll JSONB,
    reactions JSONB DEFAULT '{}'::jsonb,
    comments JSONB DEFAULT '[]'::jsonb,
    release_date TEXT
);

-- Enable Row Level Security (optional; disable/bypass with Service Key, or insert policy for authenticated)
-- By default inside this system context, we can query safely if RLS is configured or disabled.
-- Alter table commands to disable RLS if desired for rapid development:
-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE resources DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE courses DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE personas DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE announcements DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
