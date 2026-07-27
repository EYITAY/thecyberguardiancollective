import dotenv from 'dotenv';
import path from 'path';

// Load .env file explicitly
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile();
  }
} catch (_) {
  // Ignore if .env is missing or already loaded
}

import express from 'express';
import { createServer as createViteServer } from 'vite';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';

if (typeof globalThis.WebSocket === 'undefined') {
  (globalThis as any).WebSocket = ws;
}
import { GoogleGenAI } from '@google/genai';
import { mockResources, mockCourses, mockPersonas, mockAnnouncements, mockCommunityPosts, mockAuthors } from './data/mockData.js';

// Define port & secret
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'cyber-guardian-super-secret-key';

// Lazy Gemini API initialization
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required but not set.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Initialize Express app
const app = express();

// Lazy Database Initialization for Serverless environments (like Vercel)
let isInitialized = false;
let initPromise: Promise<void> | null = null;

async function ensureInitialized() {
  if (isInitialized) return;
  if (!initPromise) {
    initPromise = (async () => {
      console.log('Lazy serverless initialization triggered...');
      await seedDB();
      await syncFromSupabase();
      isInitialized = true;
      console.log('Lazy serverless initialization completed.');
    })();
  }
  return initPromise;
}

// Request Interceptor to block until initialization completes
app.use(async (req, res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (err: any) {
    console.error('Lazy initialization error:', err);
    next(err);
  }
});

// Stripe Webhook needs raw body parsing BEFORE express.json() is applied
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), async (req: any, res) => {
  const sig = req.headers['stripe-signature'];
  let event: any;

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = getStripeClient();

  if (stripe && sig && webhookSecret) {
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error(`[Stripe Webhook Error] Signature verification failed: ${err.message}`);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
  } else {
    // Fallback/Simulated webhook processing if webhook secret is missing (e.g. testing / local simulator)
    try {
      event = JSON.parse(req.body.toString());
      console.log('[Stripe Webhook] Simulated or unverified event processed:', event.type);
    } catch (err: any) {
      console.error('[Stripe Webhook Error] Failed to parse request body as JSON:', err.message);
      return res.status(400).send(`Invalid JSON: ${err.message}`);
    }
  }

  // Process the webhook event
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const planName = session.metadata?.planName;

        if (userId && planName) {
          const user = db.users.find(u => u._id === userId);
          if (user) {
            user.tier = planName === 'Annual' ? 'Annual' : 'Monthly';
            if (planName === 'Annual') {
              user.monthlyCredits = 50;
              user.creditsUsed = 0;
            } else {
              user.monthlyCredits = 0;
              user.creditsUsed = 0;
            }
            await saveUserToSupabase(user);
            console.log(`[Stripe Webhook] Successfully upgraded user ${userId} to ${planName} via Webhook.`);
          } else {
            console.warn(`[Stripe Webhook] User ${userId} not found for completed checkout session.`);
          }
        } else {
          console.warn('[Stripe Webhook] Missing userId or planName in checkout session metadata.');
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const userId = subscription.metadata?.userId;
        if (userId) {
          const user = db.users.find(u => u._id === userId);
          if (user) {
            user.tier = 'Unsubscribed';
            user.monthlyCredits = 0;
            user.creditsUsed = 0;
            await saveUserToSupabase(user);
            console.log(`[Stripe Webhook] User ${userId} subscription deleted. Set tier to Unsubscribed.`);
          }
        }
        break;
      }
      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }
  } catch (err: any) {
    console.error('[Stripe Webhook Error] Error processing event:', err);
  }

  res.json({ received: true });
});

// Configure general body parser for other routes
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payments/webhook') {
    next();
  } else {
    express.json({ limit: '10mb' })(req, res, next);
  }
});

// Set Cache-Control headers to disable caching for the Service Worker and App entry point,
// which prevents stale cache traps where the browser loads outdated cached versions of index.html.
app.use((req, res, next) => {
  const cleanPath = req.path.toLowerCase();
  if (cleanPath === '/' || cleanPath === '/index.html' || cleanPath === '/service-worker.js') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
  }
  next();
});

// Dynamic Supabase client getter
let supabaseInstance: any = null;
let currentSupabaseUrl: string | null = null;

function getSupabaseClient(): any {
  try {
    dotenv.config({ path: path.resolve(process.cwd(), '.env'), override: true });
  } catch (_) {}

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = 
    process.env.SUPABASE_SERVICE_ROLE_KEY || 
    process.env.SUPABASE_ANON_KEY || 
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (supabaseUrl && supabaseUrl.trim() && supabaseKey && supabaseKey.trim()) {
    if (!supabaseInstance || currentSupabaseUrl !== supabaseUrl.trim()) {
      try {
        supabaseInstance = createClient(supabaseUrl.trim(), supabaseKey.trim(), {
          auth: {
            persistSession: false
          }
        });
        currentSupabaseUrl = supabaseUrl.trim();
        console.log('Supabase client initialized successfully!');
      } catch (err) {
        console.error('Failed to initialize Supabase client:', err);
      }
    }
    return supabaseInstance;
  }
  return null;
}

// In-Memory Database (acts as a transient cache when Supabase is active)
const db = {
  users: [] as any[],
  resources: [] as any[],
  courses: [] as any[],
  personas: [] as any[],
  announcements: [] as any[],
  posts: [] as any[]
};

// ==========================================
// SUPABASE SYNC & PERSISTENCE HELPERS
// ==========================================

async function saveUserToSupabase(user: any) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const dbUser = {
      _id: user._id,
      _creation_time: user._creationTime,
      name: user.name,
      email: user.email,
      role: user.role,
      tier: user.tier,
      avatar_url: user.avatarUrl,
      monthly_credits: user.monthlyCredits,
      credits_used: user.creditsUsed,
      password_hash: user.passwordHash,
      family_name: user.familyName || '',
      streak_count: user.streakCount !== undefined ? user.streakCount : 3,
      last_checked_in: user.lastCheckedIn || null,
      router_checklist: user.routerChecklist || {},
      media_checklist: user.mediaChecklist || {},
      password_checklist: user.passwordChecklist || {},
      quiz_completed: !!user.quizCompleted,
      security_index: user.securityIndex || 0,
      agreed_to_guidelines: !!user.agreedToGuidelines
    };
    const { error } = await supabase.from('users').upsert(dbUser);
    if (error) console.error('Supabase saveUser error:', error.message);
  } catch (err) {
    console.error('Failed to save user to Supabase:', err);
  }
}

async function saveResourceToSupabase(resItem: any) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('resources').upsert({
      _id: resItem._id,
      _creation_time: resItem._creationTime,
      title: resItem.title,
      type: resItem.type,
      required_tier: resItem.requiredTier,
      summary: resItem.summary,
      full_content: resItem.fullContent,
      image_url: resItem.imageUrl,
      video_url: resItem.videoUrl,
      pdf_base64: resItem.pdfBase64,
      tags: resItem.tags || [],
      release_date: resItem.releaseDate
    });
    if (error) console.error('Supabase saveResource error:', error.message);
  } catch (err) {
    console.error('Failed to save resource to Supabase:', err);
  }
}

async function deleteResourceFromSupabase(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('resources').delete().eq('_id', id);
    if (error) console.error('Supabase deleteResource error:', error.message);
  } catch (err) {
    console.error('Failed to delete resource from Supabase:', err);
  }
}

async function saveCourseToSupabase(course: any) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('courses').upsert({
      _id: course._id,
      _creation_time: course._creationTime,
      title: course.title,
      summary: course.summary,
      image_url: course.imageUrl,
      required_tier: course.requiredTier,
      modules: course.modules || [],
      release_date: course.releaseDate,
      video_url: course.videoUrl,
      prerequisites: course.prerequisites || []
    });
    if (error) console.error('Supabase saveCourse error:', error.message);
  } catch (err) {
    console.error('Failed to save course to Supabase:', err);
  }
}

async function deleteCourseFromSupabase(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('courses').delete().eq('_id', id);
    if (error) console.error('Supabase deleteCourse error:', error.message);
  } catch (err) {
    console.error('Failed to delete course from Supabase:', err);
  }
}

async function savePersonaToSupabase(persona: any) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('personas').upsert({
      _id: persona._id,
      _creation_time: persona._creationTime,
      name: persona.name,
      description: persona.description,
      system_instruction: persona.systemInstruction,
      avatar: persona.avatar,
      prompt_placeholder: persona.promptPlaceholder,
      coaching_tips: persona.coachingTips || [],
      release_date: persona.releaseDate
    });
    if (error) console.error('Supabase savePersona error:', error.message);
  } catch (err) {
    console.error('Failed to save persona to Supabase:', err);
  }
}

async function deletePersonaFromSupabase(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('personas').delete().eq('_id', id);
    if (error) console.error('Supabase deletePersona error:', error.message);
  } catch (err) {
    console.error('Failed to delete persona from Supabase:', err);
  }
}

async function saveAnnouncementToSupabase(ann: any) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('announcements').upsert({
      _id: ann._id,
      _creation_time: ann._creationTime,
      is_visible: ann.isVisible,
      title: ann.title,
      message: ann.message,
      link_text: ann.linkText,
      link_url: ann.linkUrl,
      release_date: ann.releaseDate
    });
    if (error) console.error('Supabase saveAnnouncement error:', error.message);
  } catch (err) {
    console.error('Failed to save announcement to Supabase:', err);
  }
}

async function deleteAnnouncementFromSupabase(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('announcements').delete().eq('_id', id);
    if (error) console.error('Supabase deleteAnnouncement error:', error.message);
  } catch (err) {
    console.error('Failed to delete announcement from Supabase:', err);
  }
}

async function savePostToSupabase(post: any) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('posts').upsert({
      _id: post._id,
      _creation_time: post._creationTime,
      author: post.author,
      author_id: post.authorId,
      text_content: post.textContent,
      image_url: post.imageUrl,
      video_url: post.videoUrl,
      poll: post.poll,
      reactions: post.reactions || {},
      comments: post.comments || [],
      release_date: post.releaseDate
    });
    if (error) console.error('Supabase savePost error:', error.message);
  } catch (err) {
    console.error('Failed to save post to Supabase:', err);
  }
}

async function deletePostFromSupabase(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('posts').delete().eq('_id', id);
    if (error) console.error('Supabase deletePost error:', error.message);
  } catch (err) {
    console.error('Failed to delete post from Supabase:', err);
  }
}

async function syncFromSupabase() {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  console.log('Synchronizing state from Supabase...');
  try {
    // 1. Users
    const { data: users, error: usersErr } = await supabase.from('users').select('*');
    if (usersErr) {
      console.warn('Could not fetch users from Supabase (tables may not exist yet):', usersErr.message);
    } else if (users && users.length > 0) {
      db.users = users.map((u: any) => ({
        _id: u._id,
        _creationTime: Number(u._creation_time || Date.now()),
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        tier: u.tier,
        avatarUrl: u.avatar_url,
        monthlyCredits: u.monthly_credits,
        creditsUsed: u.credits_used,
        passwordHash: u.password_hash,
        familyName: u.family_name || '',
        streakCount: Number(u.streak_count || 3),
        lastCheckedIn: u.last_checked_in || null,
        routerChecklist: u.router_checklist || {},
        mediaChecklist: u.media_checklist || {},
        passwordChecklist: u.password_checklist || {},
        quizCompleted: !!u.quiz_completed,
        securityIndex: Number(u.security_index || 0),
        agreedToGuidelines: !!u.agreed_to_guidelines
      }));
      console.log(` - Synced ${db.users.length} users from Supabase.`);
    }

    // 2. Resources
    const { data: resources, error: resErr } = await supabase.from('resources').select('*');
    if (!resErr && resources && resources.length > 0) {
      db.resources = resources.map((r: any) => ({
        _id: r._id,
        _creationTime: Number(r._creation_time || Date.now()),
        title: r.title,
        type: r.type,
        requiredTier: r.required_tier,
        summary: r.summary,
        fullContent: r.full_content,
        imageUrl: r.image_url,
        videoUrl: r.video_url,
        pdfBase64: r.pdf_base64,
        tags: r.tags || [],
        releaseDate: r.release_date
      }));
      console.log(` - Synced ${db.resources.length} resources from Supabase.`);
    }

    // 3. Courses
    const { data: courses, error: coursesErr } = await supabase.from('courses').select('*');
    if (!coursesErr && courses && courses.length > 0) {
      db.courses = courses.map((c: any) => ({
        _id: c._id,
        _creationTime: Number(c._creation_time || Date.now()),
        title: c.title,
        summary: c.summary,
        imageUrl: c.image_url,
        requiredTier: c.required_tier,
        modules: c.modules || [],
        releaseDate: c.release_date,
        videoUrl: c.video_url,
        prerequisites: c.prerequisites || []
      }));
      console.log(` - Synced ${db.courses.length} courses from Supabase.`);
    }

    // 4. Personas
    const { data: personas, error: personasErr } = await supabase.from('personas').select('*');
    if (!personasErr && personas && personas.length > 0) {
      db.personas = personas.map((p: any) => ({
        _id: p._id,
        _creationTime: Number(p._creation_time || Date.now()),
        name: p.name,
        description: p.description,
        systemInstruction: p.system_instruction,
        avatar: p.avatar,
        promptPlaceholder: p.prompt_placeholder,
        coachingTips: p.coaching_tips || [],
        releaseDate: p.release_date
      }));
      console.log(` - Synced ${db.personas.length} personas from Supabase.`);
    }

    // 5. Announcements
    const { data: announcements, error: annErr } = await supabase.from('announcements').select('*');
    if (!annErr && announcements && announcements.length > 0) {
      db.announcements = announcements.map((a: any) => ({
        _id: a._id,
        _creationTime: Number(a._creation_time || Date.now()),
        isVisible: a.is_visible,
        title: a.title,
        message: a.message,
        linkText: a.link_text,
        linkUrl: a.link_url,
        releaseDate: a.release_date
      }));
      console.log(` - Synced ${db.announcements.length} announcements from Supabase.`);
    }

    // 6. Posts
    const { data: posts, error: postsErr } = await supabase.from('posts').select('*');
    if (!postsErr && posts && posts.length > 0) {
      db.posts = posts.map((p: any) => ({
        _id: p._id,
        _creationTime: Number(p._creation_time || Date.now()),
        author: p.author,
        authorId: p.author_id,
        textContent: p.text_content,
        imageUrl: p.image_url,
        videoUrl: p.video_url,
        poll: p.poll,
        reactions: p.reactions || {},
        comments: p.comments || [],
        releaseDate: p.release_date
      }));
      console.log(` - Synced ${db.posts.length} posts from Supabase.`);
    }

    // If Supabase contains nothing but was successfully queried, let's seed the empty Supabase tables
    // with our seeded data so that the tables are ready-to-go!
    if (!usersErr && users?.length === 0) {
      console.log('Supabase tables are empty. Seeding initial records to Supabase...');
      for (const u of db.users) {
        await saveUserToSupabase(u);
      }
      for (const r of db.resources) {
        await saveResourceToSupabase(r);
      }
      for (const c of db.courses) {
        await saveCourseToSupabase(c);
      }
      for (const p of db.personas) {
        await savePersonaToSupabase(p);
      }
      for (const a of db.announcements) {
        await saveAnnouncementToSupabase(a);
      }
      for (const p of db.posts) {
        await savePostToSupabase(p);
      }
      console.log('Seeded Supabase database successfully!');
    }

  } catch (err) {
    console.error('Error synchronizing database with Supabase:', err);
  }
}


// Dynamic Stripe client getter
let stripeInstance: Stripe | null = null;
let currentStripeKey: string | null = null;

function getStripeClient(): Stripe | null {
  try {
    dotenv.config({ path: path.resolve(process.cwd(), '.env'), override: true });
  } catch (_) {}

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (stripeKey && stripeKey.trim()) {
    if (!stripeInstance || currentStripeKey !== stripeKey.trim()) {
      try {
        stripeInstance = new Stripe(stripeKey.trim(), { apiVersion: '2023-10-16' as any });
        currentStripeKey = stripeKey.trim();
        console.log('Stripe client initialized successfully.');
      } catch (err) {
        console.error('Failed to initialize Stripe client:', err);
      }
    }
    return stripeInstance;
  }
  return null;
}

// Helper: Seed initial database on server start
async function seedDB() {
  // Mock data is statically imported at the top-level of the module
  
  // Seed Users
  Object.values(mockAuthors).forEach((author: any) => {
    // Seed default passwords
    const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'adminpassword';
    const passwordText = author.role === 'Admin' ? defaultAdminPassword : 'password';
    db.users.push({
      ...author,
      passwordHash: bcrypt.hashSync(passwordText, 10),
      _id: author._id,
      email: author.email || `${author.id}@example.com`
    });
  });

  // Seed resources, courses, personas, announcements, posts
  db.resources = [...mockResources];
  db.courses = [...mockCourses];
  db.personas = [...mockPersonas];
  db.announcements = [...mockAnnouncements];
  db.posts = [...mockCommunityPosts];

  console.log('In-memory database seeded successfully:');
  console.log(` - Users: ${db.users.length}`);
  console.log(` - Resources: ${db.resources.length}`);
  console.log(` - Courses: ${db.courses.length}`);
  console.log(` - Personas: ${db.personas.length}`);
}

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token missing' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin Protection Middleware
const requireAdmin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === 'Admin') {
    next();
  } else {
    res.status(403).json({ error: 'Access denied: Administrator privileges required' });
  }
};

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing registration details' });
  }

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  const id = `user-${Date.now()}`;
  const newUser = {
    _id: id,
    _creationTime: Date.now(),
    id,
    name,
    email: email.toLowerCase(),
    role: 'Member' as const,
    tier: 'Unsubscribed',
    avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
    monthlyCredits: 0,
    creditsUsed: 0,
    passwordHash: bcrypt.hashSync(password, 10),
    familyName: '',
    streakCount: 3,
    lastCheckedIn: null,
    routerChecklist: {},
    mediaChecklist: {},
    passwordChecklist: {},
    quizCompleted: false,
    securityIndex: 0,
    agreedToGuidelines: false
  };

  db.users.push(newUser);
  saveUserToSupabase(newUser);

  const token = jwt.sign(
    { _id: newUser._id, email: newUser.email, role: newUser.role, tier: newUser.tier },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { passwordHash, ...userResponse } = newUser;
  res.status(201).json({ user: userResponse, token });
});

// Admin Register (Sign up as Admin)
app.post('/api/auth/admin-register', (req, res) => {
  const { name, email, password, adminKey } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing registration details' });
  }

  const requiredKey = process.env.ADMIN_SECRET_KEY || 'CYBER_ADMIN_2026';
  if (adminKey && adminKey !== requiredKey) {
    return res.status(403).json({ error: 'Invalid Admin Access Key' });
  }

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'Email already registered. Try signing in or upgrading your existing account.' });
  }

  const id = `admin-${Date.now()}`;
  const newAdmin = {
    _id: id,
    _creationTime: Date.now(),
    id,
    name,
    email: email.toLowerCase(),
    role: 'Admin' as const,
    tier: 'Annual',
    avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
    monthlyCredits: 999,
    creditsUsed: 0,
    passwordHash: bcrypt.hashSync(password, 10),
    familyName: 'Admin Guard',
    streakCount: 10,
    lastCheckedIn: null,
    routerChecklist: {},
    mediaChecklist: {},
    passwordChecklist: {},
    quizCompleted: true,
    securityIndex: 100,
    agreedToGuidelines: true
  };

  db.users.push(newAdmin);
  saveUserToSupabase(newAdmin);

  const token = jwt.sign(
    { _id: newAdmin._id, email: newAdmin.email, role: newAdmin.role, tier: newAdmin.tier },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { passwordHash, ...userResponse } = newAdmin;
  res.status(201).json({ user: userResponse, token });
});

// Upgrade existing logged in user to Admin role
app.post('/api/auth/upgrade-to-admin', authenticateToken, (req: any, res) => {
  const { adminKey } = req.body;
  const requiredKey = process.env.ADMIN_SECRET_KEY || 'CYBER_ADMIN_2026';
  
  if (!adminKey || adminKey !== requiredKey) {
    return res.status(403).json({ error: 'Invalid Admin Access Key' });
  }

  const user = db.users.find(u => u._id === req.user._id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.role = 'Admin';
  user.tier = 'Annual';
  saveUserToSupabase(user);

  const token = jwt.sign(
    { _id: user._id, email: user.email, role: user.role, tier: user.tier },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { passwordHash, ...userResponse } = user;
  res.json({ message: 'Upgraded to Administrator successfully!', user: userResponse, token });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing credentials' });
  }

  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { _id: user._id, email: user.email, role: user.role, tier: user.tier },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { passwordHash, ...userResponse } = user;
  res.json({ user: userResponse, token });
});

// Current User profile
app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  const user = db.users.find(u => u._id === req.user._id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  const { passwordHash, ...userResponse } = user;
  res.json(userResponse);
});

// Update Profile
app.put('/api/auth/profile', authenticateToken, (req: any, res) => {
  const user = db.users.find(u => u._id === req.user._id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const {
    name,
    email,
    password,
    familyName,
    streakCount,
    lastCheckedIn,
    routerChecklist,
    mediaChecklist,
    passwordChecklist,
    quizCompleted,
    securityIndex,
    agreedToGuidelines
  } = req.body;

  if (name) user.name = name;
  if (email) {
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u._id !== user._id);
    if (existing) {
      return res.status(400).json({ error: 'Email already taken' });
    }
    user.email = email.toLowerCase();
  }
  if (password) {
    user.passwordHash = bcrypt.hashSync(password, 10);
  }

  if (familyName !== undefined) user.familyName = familyName;
  if (streakCount !== undefined) user.streakCount = streakCount;
  if (lastCheckedIn !== undefined) user.lastCheckedIn = lastCheckedIn;
  if (routerChecklist !== undefined) user.routerChecklist = routerChecklist;
  if (mediaChecklist !== undefined) user.mediaChecklist = mediaChecklist;
  if (passwordChecklist !== undefined) user.passwordChecklist = passwordChecklist;
  if (quizCompleted !== undefined) user.quizCompleted = !!quizCompleted;
  if (securityIndex !== undefined) user.securityIndex = securityIndex;
  if (agreedToGuidelines !== undefined) user.agreedToGuidelines = !!agreedToGuidelines;

  saveUserToSupabase(user);

  const { passwordHash, ...userResponse } = user;
  res.json(userResponse);
});


// ==========================================
// DYNAMIC APP ENDPOINTS
// ==========================================

// Resources
app.get('/api/resources', (req, res) => {
  res.json(db.resources);
});

// Courses
app.get('/api/courses', (req, res) => {
  res.json(db.courses);
});

// AI Personas
app.get('/api/personas', (req, res) => {
  res.json(db.personas);
});

// Announcements
app.get('/api/announcements', (req, res) => {
  res.json(db.announcements);
});


// ==========================================
// STRIPE PAYMENTS & PLAN CONFIRMATION
// ==========================================

// Create Checkout Session
app.post('/api/payments/checkout-session', authenticateToken, async (req: any, res) => {
  const { planName } = req.body; // 'Monthly' or 'Annual'
  if (!planName || (planName !== 'Monthly' && planName !== 'Annual')) {
    return res.status(400).json({ error: 'Invalid plan selected' });
  }

  const origin = req.headers.origin || `http://localhost:${PORT}`;
  const stripe = getStripeClient();

  if (stripe) {
    try {
      const priceId = planName === 'Annual' 
        ? process.env.STRIPE_ANNUAL_PRICE_ID 
        : process.env.STRIPE_MONTHLY_PRICE_ID;

      const lineItems: any[] = [];
      if (priceId && priceId.trim()) {
        lineItems.push({
          price: priceId.trim(),
          quantity: 1,
        });
      } else {
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${planName} Cyber Guardian Plan`,
              description: planName === 'Annual' ? 'Complete access with AI practice tools' : 'Access to guardian resources and courses',
            },
            unit_amount: planName === 'Annual' ? 27700 : 2700, // $277.00 / year or $27.00 / month
            recurring: {
              interval: planName === 'Annual' ? 'year' : 'month',
            },
          },
          quantity: 1,
        });
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'subscription',
        success_url: `${origin}/#/dashboard?payment=success&plan=${planName}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/#/settings?payment=cancel`,
        metadata: {
          userId: req.user._id,
          planName
        }
      });
      res.json({ checkoutUrl: session.url });
    } catch (err: any) {
      console.error('Stripe Session Creation Error:', err);
      res.status(500).json({ error: err.message || 'Failed to create stripe payment session' });
    }
  } else {
    res.status(400).json({ error: 'Stripe integration is not configured. Please add your STRIPE_SECRET_KEY in environment settings.' });
  }
});

// Confirm Payment
app.post('/api/payments/confirm', authenticateToken, async (req: any, res) => {
  const { plan, sessionId } = req.body;
  if (!plan || !sessionId) {
    return res.status(400).json({ error: 'Missing confirmation parameters' });
  }

  const stripe = getStripeClient();
  if (stripe) {
    try {
      if (!sessionId.startsWith('cs_')) {
        return res.status(400).json({ error: 'Invalid checkout session ID' });
      }
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.payment_status !== 'paid' && session.status !== 'complete') {
        return res.status(400).json({ error: 'Payment has not been completed on Stripe' });
      }
      if (session.metadata?.userId && session.metadata.userId !== req.user._id) {
        return res.status(403).json({ error: 'Checkout session does not belong to the current authenticated user' });
      }
    } catch (err: any) {
      console.error('Stripe verification error:', err);
      return res.status(400).json({ error: 'Could not verify checkout session with Stripe' });
    }
  } else {
    return res.status(400).json({ error: 'Stripe is not configured on the server' });
  }

  const user = db.users.find(u => u._id === req.user._id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Upgrade the user
  user.tier = plan;
  if (plan === 'Annual') {
    user.monthlyCredits = 50;
    user.creditsUsed = 0;
  } else {
    user.monthlyCredits = 0;
    user.creditsUsed = 0;
  }

  saveUserToSupabase(user);

  // Generate new token with updated tier
  const token = jwt.sign(
    { _id: user._id, email: user.email, role: user.role, tier: user.tier },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { passwordHash, ...userResponse } = user;
  res.json({ success: true, user: userResponse, token });
});


// ==========================================
// COMMUNITY FEED ENDPOINTS
// ==========================================

// Get Posts
app.get('/api/posts', (req, res) => {
  res.json(db.posts);
});

// Create Post
app.post('/api/posts', authenticateToken, (req: any, res) => {
  const { textContent, imageUrl, videoUrl, poll, releaseDate } = req.body;
  const user = db.users.find(u => u._id === req.user._id);

  if (!user) return res.status(404).json({ error: 'User not found' });

  const id = `post-${Date.now()}`;
  const newPost = {
    _id: id,
    _creationTime: Date.now(),
    author: {
      _id: user._id,
      _creationTime: user._creationTime,
      id: user.id,
      name: user.name,
      role: user.role,
      tier: user.tier,
      avatarUrl: user.avatarUrl
    },
    authorId: user._id,
    textContent,
    imageUrl,
    videoUrl,
    poll,
    releaseDate,
    reactions: {},
    comments: []
  };

  db.posts.unshift(newPost);
  savePostToSupabase(newPost);
  res.status(201).json(newPost);
});

// Delete Post
app.delete('/api/posts/:postId', authenticateToken, (req: any, res) => {
  const { postId } = req.params;
  const index = db.posts.findIndex(p => p._id === postId);

  if (index === -1) return res.status(404).json({ error: 'Post not found' });

  const post = db.posts[index];
  // Allow deleting if user is Admin or the Author
  if (req.user.role === 'Admin' || post.authorId === req.user._id) {
    db.posts.splice(index, 1);
    deletePostFromSupabase(postId);
    return res.json({ success: true });
  }

  res.status(403).json({ error: 'Unauthorized to delete this post' });
});

// Add Reaction
app.post('/api/posts/:postId/reactions', authenticateToken, (req: any, res) => {
  const { postId } = req.params;
  const { type } = req.body; // emoji reaction like '👍', '❤️', etc.
  const userId = req.user._id;

  const post = db.posts.find(p => p._id === postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  if (!post.reactions) post.reactions = {};
  if (!post.reactions[type]) post.reactions[type] = [];

  const existingIndex = post.reactions[type].indexOf(userId);
  if (existingIndex > -1) {
    // Toggle: remove reaction
    post.reactions[type].splice(existingIndex, 1);
  } else {
    // Add reaction
    post.reactions[type].push(userId);
  }

  savePostToSupabase(post);
  res.json(post);
});

// Add Comment
app.post('/api/posts/:postId/comments', authenticateToken, (req: any, res) => {
  const { postId } = req.params;
  const { textContent } = req.body;
  const user = db.users.find(u => u._id === req.user._id);

  if (!user) return res.status(404).json({ error: 'User not found' });

  const post = db.posts.find(p => p._id === postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const comment = {
    id: `comment-${Date.now()}`,
    author: {
      _id: user._id,
      _creationTime: user._creationTime,
      id: user.id,
      name: user.name,
      role: user.role,
      tier: user.tier,
      avatarUrl: user.avatarUrl
    },
    timestamp: Date.now(),
    textContent
  };

  post.comments.push(comment);
  savePostToSupabase(post);
  res.status(201).json(post);
});

// Delete Comment
app.delete('/api/posts/:postId/comments/:commentId', authenticateToken, (req: any, res) => {
  const { postId, commentId } = req.params;
  const post = db.posts.find(p => p._id === postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const idx = post.comments.findIndex((c: any) => c.id === commentId);
  if (idx === -1) return res.status(404).json({ error: 'Comment not found' });

  const comment = post.comments[idx];
  // Allow deleting if user is Admin or comment author or post author
  if (req.user.role === 'Admin' || comment.author._id === req.user._id || post.authorId === req.user._id) {
    post.comments.splice(idx, 1);
    savePostToSupabase(post);
    return res.json(post);
  }

  res.status(403).json({ error: 'Unauthorized to delete this comment' });
});

// Edit Post Text Content
app.put('/api/posts/:postId', authenticateToken, (req: any, res) => {
  const { postId } = req.params;
  const { textContent } = req.body;
  const post = db.posts.find(p => p._id === postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  // Only author or admin can edit post
  if (post.authorId !== req.user._id && req.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Unauthorized to edit this post' });
  }

  // Free tier cannot edit what they already posted
  if (req.user.tier === 'Unsubscribed') {
    return res.status(403).json({ error: 'Free tier users cannot edit posts' });
  }

  // Polls cannot be edited
  if (post.poll) {
    return res.status(400).json({ error: 'Poll posts cannot be edited' });
  }

  post.textContent = textContent;
  savePostToSupabase(post);
  res.json(post);
});

// Vote in Poll
app.post('/api/posts/:postId/vote', authenticateToken, (req: any, res) => {
  const { postId } = req.params;
  const { optionId } = req.body;
  const post = db.posts.find(p => p._id === postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (!post.poll) return res.status(400).json({ error: 'No poll on this post' });

  post.poll.options.forEach((opt: any) => {
    // Remove user vote from all options first
    opt.voterIds = (opt.voterIds || []).filter((id: any) => id !== req.user._id);
    // Add user vote to the target option
    if (opt.id === optionId) {
      opt.voterIds.push(req.user._id);
    }
  });

  savePostToSupabase(post);
  res.json(post);
});


// ==========================================
// ADMIN CONTENT CRUD ENDPOINTS
// ==========================================

// Verify Admin Privilege
app.get('/api/admin/verify', authenticateToken, requireAdmin, (req, res) => {
  res.json({ valid: true });
});

// Create/Update Resource
app.post('/api/admin/resources', authenticateToken, requireAdmin, (req, res) => {
  const resourceData = req.body;
  if (resourceData._id && resourceData._id.startsWith('res-')) {
    // Update
    const idx = db.resources.findIndex(r => r._id === resourceData._id);
    if (idx > -1) {
      db.resources[idx] = { ...db.resources[idx], ...resourceData };
      saveResourceToSupabase(db.resources[idx]);
      return res.json(db.resources[idx]);
    }
  }
  // Create
  const id = `res-${Date.now()}`;
  const newRes = {
    ...resourceData,
    _id: id,
    _creationTime: Date.now()
  };
  db.resources.unshift(newRes);
  saveResourceToSupabase(newRes);
  res.status(201).json(newRes);
});

app.delete('/api/admin/resources/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  db.resources = db.resources.filter(r => r._id !== id);
  deleteResourceFromSupabase(id);
  res.json({ success: true });
});

// Create/Update Course
app.post('/api/admin/courses', authenticateToken, requireAdmin, (req, res) => {
  const courseData = req.body;
  if (courseData._id && courseData._id.startsWith('course-')) {
    // Update
    const idx = db.courses.findIndex(c => c._id === courseData._id);
    if (idx > -1) {
      db.courses[idx] = { ...db.courses[idx], ...courseData };
      saveCourseToSupabase(db.courses[idx]);
      return res.json(db.courses[idx]);
    }
  }
  // Create
  const id = `course-${Date.now()}`;
  const newCourse = {
    ...courseData,
    _id: id,
    _creationTime: Date.now()
  };
  db.courses.unshift(newCourse);
  saveCourseToSupabase(newCourse);
  res.status(201).json(newCourse);
});

app.delete('/api/admin/courses/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  db.courses = db.courses.filter(c => c._id !== id);
  deleteCourseFromSupabase(id);
  res.json({ success: true });
});

// Create/Update AI Persona
app.post('/api/admin/personas', authenticateToken, requireAdmin, (req, res) => {
  const personaData = req.body;
  if (personaData._id && personaData._id.startsWith('persona-')) {
    // Update
    const idx = db.personas.findIndex(p => p._id === personaData._id);
    if (idx > -1) {
      db.personas[idx] = { ...db.personas[idx], ...personaData };
      savePersonaToSupabase(db.personas[idx]);
      return res.json(db.personas[idx]);
    }
  }
  // Create
  const id = `persona-${Date.now()}`;
  const newPersona = {
    ...personaData,
    _id: id,
    _creationTime: Date.now()
  };
  db.personas.unshift(newPersona);
  savePersonaToSupabase(newPersona);
  res.status(201).json(newPersona);
});

app.delete('/api/admin/personas/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  db.personas = db.personas.filter(p => p._id !== id);
  deletePersonaFromSupabase(id);
  res.json({ success: true });
});

// Create/Update Announcement
app.post('/api/admin/announcements', authenticateToken, requireAdmin, (req, res) => {
  const annData = req.body;
  if (annData._id && annData._id.startsWith('ann-')) {
    // Update
    const idx = db.announcements.findIndex(a => a._id === annData._id);
    if (idx > -1) {
      db.announcements[idx] = { ...db.announcements[idx], ...annData };
      saveAnnouncementToSupabase(db.announcements[idx]);
      return res.json(db.announcements[idx]);
    }
  }
  // Create
  const id = `ann-${Date.now()}`;
  const newAnn = {
    ...annData,
    _id: id,
    _creationTime: Date.now()
  };
  db.announcements.unshift(newAnn);
  saveAnnouncementToSupabase(newAnn);
  res.status(201).json(newAnn);
});

app.delete('/api/admin/announcements/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  db.announcements = db.announcements.filter(a => a._id !== id);
  deleteAnnouncementFromSupabase(id);
  res.json({ success: true });
});

// Manage Admin & User Passwords/Roles
app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
  const safeUsers = db.users.map(({ passwordHash, ...u }) => u);
  res.json(safeUsers);
});

app.put('/api/admin/users/:userId/password', authenticateToken, requireAdmin, (req, res) => {
  const { userId } = req.params;
  const { newPassword } = req.body;
  
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  const user = db.users.find(u => u._id === userId || u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.passwordHash = bcrypt.hashSync(newPassword, 10);
  saveUserToSupabase(user);

  const { passwordHash, ...safeUser } = user;
  res.json({ message: 'Password updated successfully', user: safeUser });
});

app.put('/api/admin/users/:userId/role', authenticateToken, requireAdmin, (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  if (role !== 'Admin' && role !== 'Member') {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const user = db.users.find(u => u._id === userId || u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.role = role;
  saveUserToSupabase(user);

  const { passwordHash, ...safeUser } = user;
  res.json({ message: 'User role updated successfully', user: safeUser });
});

// ==========================================
// GEMINI AI CHAT ENDPOINT
// ==========================================

app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { message, history, systemInstruction } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }
    
    const client = getGeminiClient();
    
    // Map history to @google/genai format:
    // { role: 'user' | 'model', parts: [{ text: string }] }
    const mappedHistory = (history || []).map((msg: any) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.text || '' }]
    }));
    
    const chat = client.chats.create({
      model: 'gemini-3.5-flash',
      history: mappedHistory,
      config: {
        systemInstruction: systemInstruction || 'You are a helpful assistant.'
      }
    });
    
    const response = await chat.sendMessage({ message });
    res.json({ text: response.text || '' });
  } catch (err: any) {
    console.error('Gemini API error in /api/gemini/chat:', err);
    res.status(500).json({ error: err.message || 'An error occurred during generating content' });
  }
});


// ==========================================
// INITIALIZE SERVER WITH VITE
// ==========================================

async function startServer() {
  // Seed DB first
  await seedDB();

  // Sync state from Supabase if keys are present
  await syncFromSupabase();

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  }
}

if (!process.env.VERCEL) {
  startServer();
} else {
  // Pre-trigger background initialization on Vercel spin-up
  ensureInitialized().catch(err => {
    console.error('Pre-trigger initialization error:', err);
  });
}

export default app;
