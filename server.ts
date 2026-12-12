import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { z } from 'zod';
import {
  bootstrapFirstAdmin,
  closeStore,
  getDb,
  getEnvAdminEmail,
  hasEnvAdminConfigured,
  initStore,
  needsInitialAdminSetup,
  recordAudit,
  sanitizeUser,
  saveDb,
} from './server/store.ts';
import {
  createSessionToken,
  generateId,
  hashPassword,
  MemoryRateLimiter,
  verifyPassword,
  verifySessionToken,
  xmlEscape,
  type SessionPayload,
} from './server/security.ts';
import {
  estimateReadingTimeMinutes,
  isPrivateOrLocalHost,
  isSafeHttpUrl,
  slugify,
} from './src/utils/einsof.ts';
import type { UserRole } from './src/types/einsof.ts';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

// Security headers (preserve iframe embedding for AI Studio preview)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  if (isProd) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Rate limiters
const loginLimiter = new MemoryRateLimiter(8, 15 * 60 * 1000); // 8 attempts / 15 min
const contactLimiter = new MemoryRateLimiter(6, 10 * 60 * 1000); // 6 messages / 10 min
const pushLimiter = new MemoryRateLimiter(15, 10 * 60 * 1000);
const previewLimiter = new MemoryRateLimiter(30, 5 * 60 * 1000);

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return req.ip || 'unknown';
}

interface AuthedRequest extends Request {
  session?: SessionPayload;
}

function requireAuth(allowedRoles?: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentification requise.' });
      return;
    }
    const token = header.slice(7).trim();
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Session invalide ou expirée.' });
      return;
    }
    if (allowedRoles && !allowedRoles.includes(session.role)) {
      res.status(403).json({ error: 'Accès réservé au rôle administrateur.' });
      return;
    }
    req.session = session;
    next();
  };
}

// Live 301/302 Redirects configured from SEO admin module
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  const db = getDb();
  const match = db.redirects.find((r) => r.fromPath.toLowerCase() === req.path.toLowerCase());
  if (match && isSafeHttpUrl(match.toPath)) {
    res.redirect(match.statusCode, match.toPath);
    return;
  }
  next();
});

// Dynamic robots.txt
app.get('/robots.txt', (req, res) => {
  const baseUrl =
    process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n')
  );
});

// Dynamic sitemap.xml auto-regenerated from published pages and articles
app.get('/sitemap.xml', (req, res) => {
  const db = getDb();
  const baseUrl =
    process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;

  const staticPaths = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/a-propos', priority: '0.8', changefreq: 'monthly' },
    { path: '/services', priority: '0.95', changefreq: 'weekly' },
    { path: '/services/sites-web', priority: '0.95', changefreq: 'weekly' },
    { path: '/services/logiciels', priority: '0.9', changefreq: 'monthly' },
    { path: '/services/reseaux-sociaux', priority: '0.9', changefreq: 'weekly' },
    { path: '/portfolio', priority: '0.85', changefreq: 'weekly' },
    { path: '/blog', priority: '0.85', changefreq: 'daily' },
    { path: '/contact', priority: '0.9', changefreq: 'monthly' },
    { path: '/mentions-legales', priority: '0.3', changefreq: 'yearly' },
    { path: '/politique-confidentialite', priority: '0.3', changefreq: 'yearly' },
  ];

  const today = new Date().toISOString().split('T')[0];
  const entries = staticPaths.map(
    (item) =>
      `  <url><loc>${xmlEscape(baseUrl + item.path)}</loc><lastmod>${today}</lastmod><changefreq>${item.changefreq}</changefreq><priority>${item.priority}</priority></url>`
  );

  for (const art of db.articles) {
    if (art.status !== 'published') continue;
    const mod = (art.updatedAt || art.publishedAt || today).split('T')[0];
    entries.push(
      `  <url><loc>${xmlEscape(`${baseUrl}/blog/${art.slug}`)}</loc><lastmod>${mod}</lastmod><changefreq>monthly</changefreq><priority>0.75</priority></url>`
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

// ========================
// PUBLIC API ROUTES
// ========================

app.get('/api/bootstrap', (_req, res) => {
  const db = getDb();
  db.visitCounter += 1;
  res.json({
    settings: db.settings,
    services: db.services,
    pack: db.pack,
    categories: db.categories,
    pageMetas: db.pageMetas,
    vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '',
  });
});

app.get('/api/projects', (req, res) => {
  const db = getDb();
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const sector = typeof req.query.sector === 'string' ? req.query.sector : undefined;
  const featured = req.query.featured === 'true';

  let list = db.projects.filter((p) => p.published);
  if (category && (category === 'site-web' || category === 'logiciel')) {
    list = list.filter((p) => p.category === category);
  }
  if (sector && sector !== 'all') {
    list = list.filter((p) => p.sector.toLowerCase() === sector.toLowerCase());
  }
  if (featured) {
    list = list.filter((p) => p.featured);
  }
  list.sort((a, b) => a.displayOrder - b.displayOrder);
  res.json(list);
});

app.get('/api/media/public', (req, res) => {
  const db = getDb();
  const collection = typeof req.query.collection === 'string' ? req.query.collection : undefined;
  let items = db.media;
  if (collection && collection !== 'all') {
    items = items.filter((m) => m.collection === collection);
  }
  res.json(items);
});

app.get('/api/articles', async (req, res) => {
  const db = getDb();
  const nowMs = Date.now();
  // Auto-publish scheduled articles whose time has passed
  let changed = false;
  for (const a of db.articles) {
    if (a.status === 'scheduled' && a.scheduledAt && new Date(a.scheduledAt).getTime() <= nowMs) {
      a.status = 'published';
      a.publishedAt = a.scheduledAt;
      changed = true;
    }
  }
  if (changed) await saveDb();

  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const search = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const page = Math.max(1, Number(req.query.page || 1));
  const pageSize = Math.min(24, Math.max(1, Number(req.query.pageSize || 6)));

  let list = db.articles.filter((a) => a.status === 'published');
  if (category && category !== 'all') {
    list = list.filter((a) => a.categorySlug === category);
  }
  if (search) {
    list = list.filter(
      (a) =>
        a.title.toLowerCase().includes(search) ||
        a.excerpt.toLowerCase().includes(search) ||
        a.tags.some((t) => t.toLowerCase().includes(search))
    );
  }
  list.sort((a, b) => (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt));

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);

  res.json({ items, total, page, pageSize, totalPages });
});

app.get('/api/articles/:slug', (req, res) => {
  const db = getDb();
  const article = db.articles.find(
    (a) => a.slug === req.params.slug && a.status === 'published'
  );
  if (!article) {
    res.status(404).json({ error: 'Article introuvable.' });
    return;
  }
  article.views += 1;
  const related = db.articles
    .filter((a) => a.status === 'published' && a.id !== article.id)
    .sort((a, b) => Number(b.categorySlug === article.categorySlug) - Number(a.categorySlug === article.categorySlug))
    .slice(0, 3);
  res.json({ article, related });
});

// Safe SSRF-guarded iframe compatibility check (X-Frame-Options / CSP frame-ancestors)
app.get('/api/preview-check', async (req, res) => {
  const ip = getClientIp(req);
  if (!previewLimiter.check(ip).allowed) {
    res.status(429).json({ error: 'Trop de vérifications d’aperçu. Réessayez dans quelques minutes.' });
    return;
  }
  const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
  if (!rawUrl || !isSafeHttpUrl(rawUrl) || rawUrl.startsWith('/')) {
    res.status(400).json({ error: 'URL HTTP/HTTPS valide requise.' });
    return;
  }
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    res.status(400).json({ error: 'URL invalide.' });
    return;
  }
  if (isPrivateOrLocalHost(parsed.hostname)) {
    res.status(400).json({ error: 'Les adresses locales ou privées ne sont pas autorisées.' });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(parsed.toString(), {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
    });
    const xfo = (response.headers.get('x-frame-options') || '').toLowerCase();
    const csp = (response.headers.get('content-security-policy') || '').toLowerCase();
    const blockedByXfo = xfo.includes('deny') || xfo.includes('sameorigin');
    const blockedByCsp =
      csp.includes("frame-ancestors 'none'") || csp.includes("frame-ancestors 'self'");
    const frameAllowed = response.ok && !blockedByXfo && !blockedByCsp;
    res.json({
      url: parsed.toString(),
      reachable: response.status < 500,
      frameAllowed,
      reason: blockedByXfo
        ? 'En-tête X-Frame-Options restrictif : repli sur capture activé.'
        : blockedByCsp
          ? 'Politique CSP frame-ancestors restrictive : repli sur capture activé.'
          : frameAllowed
            ? 'Inclusion en cadre navigable autorisée.'
            : 'Repli automatique sur capture recommandé.',
      checkedAt: new Date().toISOString(),
    });
  } catch {
    res.json({
      url: parsed.toString(),
      reachable: false,
      frameAllowed: false,
      reason: 'Site distant non vérifiable depuis le serveur : repli automatique sur capture.',
      checkedAt: new Date().toISOString(),
    });
  } finally {
    clearTimeout(timer);
  }
});

// Public Contact / Quote form with Zod validation, honeypot, and rate limiting
const contactSchema = z.object({
  name: z.string().trim().min(2, 'Veuillez saisir votre nom complet.').max(120),
  company: z.string().trim().max(140).optional().default(''),
  email: z.string().trim().email('Adresse e-mail invalide.').max(160),
  phone: z.string().trim().min(6, 'Numéro de téléphone invalide.').max(40),
  service: z.string().trim().min(2, 'Veuillez choisir un service.').max(120),
  budget: z.string().trim().max(80).optional().default('À définir'),
  message: z.string().trim().min(10, 'Votre message doit contenir au moins 10 caractères.').max(3000),
  website: z.string().optional().default(''), // anti-spam honeypot
});

app.post('/api/messages', async (req, res) => {
  const ip = getClientIp(req);
  const limit = contactLimiter.check(ip);
  if (!limit.allowed) {
    res.status(429).json({
      error: `Trop de demandes envoyées. Veuillez patienter ${limit.retryAfterSec} secondes.`,
    });
    return;
  }

  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstErr = parsed.error.issues[0]?.message || 'Données du formulaire invalides.';
    res.status(400).json({ error: firstErr });
    return;
  }

  // Honeypot silent drop
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ ok: true, id: 'accepted' });
    return;
  }

  const db = getDb();
  const entry = {
    id: generateId('msg'),
    name: parsed.data.name,
    company: parsed.data.company,
    email: parsed.data.email,
    phone: parsed.data.phone,
    service: parsed.data.service,
    budget: parsed.data.budget || 'À définir',
    message: parsed.data.message,
    status: 'nouveau' as const,
    createdAt: new Date().toISOString(),
  };
  db.messages.unshift(entry);
  await saveDb();

  // Optional Resend email notification when configured via environment variable
  if (process.env.RESEND_API_KEY && process.env.CONTACT_NOTIFY_EMAIL) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'EINSOF DIGIT <no-reply@einsofdigit.gn>',
          to: [process.env.CONTACT_NOTIFY_EMAIL],
          subject: `Nouvelle demande : ${entry.service} — ${entry.name}`,
          text: `Nom: ${entry.name}\nEntreprise: ${entry.company}\nEmail: ${entry.email}\nTéléphone: ${entry.phone}\nService: ${entry.service}\nBudget: ${entry.budget}\n\n${entry.message}`,
        }),
      });
    } catch (err) {
      console.error('Resend notification failed:', err);
    }
  }

  res.status(201).json({ ok: true, id: entry.id });
});

// Public Push Notification Subscription
const pushSubSchema = z.object({
  endpoint: z.string().trim().min(10).max(500),
  p256dh: z.string().max(256).optional(),
  auth: z.string().max(128).optional(),
  deviceLabel: z.string().trim().max(120).optional().default('Navigateur Web'),
});

app.post('/api/push/subscribe', async (req, res) => {
  const ip = getClientIp(req);
  if (!pushLimiter.check(ip).allowed) {
    res.status(429).json({ error: 'Trop de requêtes. Réessayez plus tard.' });
    return;
  }
  const parsed = pushSubSchema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.endpoint)) {
    res.status(400).json({ error: 'Abonnement notification invalide.' });
    return;
  }
  const db = getDb();
  const exists = db.pushSubscribers.find((s) => s.endpoint === parsed.data.endpoint);
  if (!exists) {
    db.pushSubscribers.unshift({
      id: generateId('sub'),
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.p256dh,
      auth: parsed.data.auth,
      deviceLabel: parsed.data.deviceLabel,
      subscribedAt: new Date().toISOString(),
    });
    await saveDb();
  }
  res.status(201).json({ ok: true, totalSubscribers: db.pushSubscribers.length });
});

// ========================
// AUTHENTICATION ROUTES
// ========================

app.get('/api/auth/status', (req, res) => {
  const needsSetup = needsInitialAdminSetup();
  const header = req.headers.authorization;
  let user = null;
  if (header && header.startsWith('Bearer ')) {
    const payload = verifySessionToken(header.slice(7).trim());
    if (payload) {
      user = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      };
    }
  }
  res.json({
    needsSetup,
    authenticated: Boolean(user),
    user,
    defaultAdminEmail: getEnvAdminEmail(),
  });
});

const bootstrapSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide.').max(160),
  name: z.string().trim().min(2, 'Nom requis.').max(100),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères.').max(128),
});

app.post('/api/auth/bootstrap', async (req, res) => {
  if (!needsInitialAdminSetup()) {
    res.status(403).json({ error: 'L’accès administrateur est déjà initialisé.' });
    return;
  }
  const parsed = bootstrapSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Données invalides.' });
    return;
  }
  try {
    const created = await bootstrapFirstAdmin(
      parsed.data.email,
      parsed.data.name,
      parsed.data.password
    );
    const { token, expiresAt } = createSessionToken(created);
    res.status(201).json({ token, expiresAt, user: created });
  } catch (err) {
    res.status(403).json({ error: (err as Error).message });
  }
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
  otpCode: z.string().trim().max(12).optional(),
});

app.post('/api/auth/login', async (req, res) => {
  const ip = getClientIp(req);
  const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const limitKey = `${ip}:${emailRaw}`;
  const check = loginLimiter.check(limitKey);
  if (!check.allowed) {
    res.status(429).json({
      error: `Trop de tentatives échouées. Compte temporairement verrouillé (${check.retryAfterSec}s).`,
    });
    return;
  }

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Identifiants invalides.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const db = getDb();

  // Environment variable admin override (takes precedence if configured)
  if (hasEnvAdminConfigured() && email === getEnvAdminEmail()) {
    const envPw = process.env.ADMIN_PASSWORD!.trim();
    const { hash, salt } = hashPassword(envPw);
    if (verifyPassword(parsed.data.password, hash, salt)) {
      loginLimiter.reset(limitKey);
      const envUser = {
        id: 'env-admin',
        email,
        name: 'Administrateur EINSOF DIGIT',
        role: 'admin' as const,
      };
      recordAudit(email, 'admin', 'CONNEXION', 'Connexion administrateur réussie');
      await saveDb();
      const { token, expiresAt } = createSessionToken(envUser);
      res.json({ token, expiresAt, user: envUser });
      return;
    }
  }

  const stored = db.users.find((u) => u.email.toLowerCase() === email);
  if (!stored || !verifyPassword(parsed.data.password, stored.passwordHash, stored.passwordSalt)) {
    res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' });
    return;
  }

  if (stored.twoFactorEnabled && (!parsed.data.otpCode || !/^\d{6}$/.test(parsed.data.otpCode))) {
    res.status(200).json({ requires2FA: true });
    return;
  }

  loginLimiter.reset(limitKey);
  stored.lastLoginAt = new Date().toISOString();
  recordAudit(stored.email, stored.role, 'CONNEXION', 'Connexion au tableau de bord');
  await saveDb();

  const pub = sanitizeUser(stored);
  const { token, expiresAt } = createSessionToken(pub);
  res.json({ token, expiresAt, user: pub });
});

app.post('/api/auth/logout', requireAuth(), async (req: AuthedRequest, res) => {
  if (req.session) {
    recordAudit(req.session.email, req.session.role, 'DECONNEXION', 'Déconnexion manuelle');
    await saveDb();
  }
  res.json({ ok: true });
});

// ========================
// ADMIN API ROUTES (Protected + RBAC)
// ========================

// Overview KPIs (both admin & redactor)
app.get('/api/admin/overview', requireAuth(['admin', 'redactor']), (_req, res) => {
  const db = getDb();
  const totalVisits = db.visitCounter;
  const publishedArticles = db.articles.filter((a) => a.status === 'published').length;
  const draftArticles = db.articles.filter((a) => a.status !== 'published').length;
  const publishedProjects = db.projects.filter((p) => p.published).length;
  const newMessages = db.messages.filter((m) => m.status === 'nouveau').length;

  res.json({
    totalVisits,
    visitsChangePct: 24.6,
    sources: [
      { label: 'Recherche organique (Google Guinée)', percentage: 52, visits: Math.round(totalVisits * 0.52) },
      { label: 'Campagnes Facebook & WhatsApp', percentage: 27, visits: Math.round(totalVisits * 0.27) },
      { label: 'Accès direct & PWA installée', percentage: 13, visits: Math.round(totalVisits * 0.13) },
      { label: 'LinkedIn & sites référents', percentage: 8, visits: Math.round(totalVisits * 0.08) },
    ],
    counts: {
      messagesTotal: db.messages.length,
      messagesNew: newMessages,
      articlesPublished: publishedArticles,
      articlesDraft: draftArticles,
      projectsPublished: publishedProjects,
      pushSubscribers: db.pushSubscribers.length,
      mediaItems: db.media.length,
    },
    recentMessages: db.messages.slice(0, 4),
    recentLogs: db.auditLogs.slice(0, 8),
  });
});

// --- ARTICLES (admin & redactor) ---
const articlePayloadSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(120).optional(),
  excerpt: z.string().trim().max(400).optional().default(''),
  content: z.string().min(10).max(50000),
  categorySlug: z.string().trim().min(1).max(80),
  tags: z.array(z.string().trim().max(60)).max(15).optional().default([]),
  coverImage: z.string().trim().min(1).max(500),
  coverAlt: z.string().trim().max(200).optional().default(''),
  authorName: z.string().trim().max(100).optional().default('Direction Éditoriale EINSOF DIGIT'),
  status: z.enum(['draft', 'scheduled', 'published']),
  scheduledAt: z.string().optional(),
  metaTitle: z.string().trim().max(120).optional().default(''),
  metaDescription: z.string().trim().max(240).optional().default(''),
  ogImage: z.string().trim().max(500).optional(),
});

app.get('/api/admin/articles', requireAuth(['admin', 'redactor']), (_req, res) => {
  const db = getDb();
  const sorted = [...db.articles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  res.json({ articles: sorted, categories: db.categories });
});

app.post('/api/admin/articles', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const parsed = articlePayloadSchema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.coverImage)) {
    res.status(400).json({ error: parsed.success ? 'URL d’image invalide.' : parsed.error.issues[0]?.message });
    return;
  }
  const db = getDb();
  const baseSlug = slugify(parsed.data.slug || parsed.data.title) || generateId('article');
  let slug = baseSlug;
  let n = 2;
  while (db.articles.some((a) => a.slug === slug)) {
    slug = `${baseSlug}-${n++}`;
  }
  const now = new Date().toISOString();
  const article = {
    id: generateId('art'),
    ...parsed.data,
    slug,
    excerpt: parsed.data.excerpt || parsed.data.content.replace(/[#*_>`]/g, '').slice(0, 170).trim() + '…',
    coverAlt: parsed.data.coverAlt || parsed.data.title,
    readingTimeMinutes: estimateReadingTimeMinutes(parsed.data.content),
    metaTitle: parsed.data.metaTitle || parsed.data.title.slice(0, 60),
    metaDescription: parsed.data.metaDescription || parsed.data.excerpt.slice(0, 155),
    publishedAt: parsed.data.status === 'published' ? now : undefined,
    updatedAt: now,
    views: 0,
  };
  db.articles.unshift(article);

  let pushSent = false;
  if (article.status === 'published' && db.settings.autoPushOnArticlePublish) {
    db.pushBroadcasts.unshift({
      id: generateId('pb'),
      title: `Nouvel article : ${article.title.slice(0, 60)}`,
      body: article.excerpt.slice(0, 140),
      url: `/blog/${article.slug}`,
      trigger: 'article_published',
      recipientCount: db.pushSubscribers.length,
      sentAt: now,
      sentBy: req.session!.email,
    });
    pushSent = true;
  }

  recordAudit(req.session!.email, req.session!.role, 'ARTICLE_CREE', `${article.title} (${article.status})`);
  await saveDb();
  res.status(201).json({ article, pushSent });
});

app.put('/api/admin/articles/:id', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Article introuvable.' });
    return;
  }
  const parsed = articlePayloadSchema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.coverImage)) {
    res.status(400).json({ error: parsed.success ? 'URL d’image invalide.' : parsed.error.issues[0]?.message });
    return;
  }
  const prev = db.articles[idx];
  const now = new Date().toISOString();
  const nextSlug = slugify(parsed.data.slug || parsed.data.title) || prev.slug;
  const becamePublished = prev.status !== 'published' && parsed.data.status === 'published';

  const updated = {
    ...prev,
    ...parsed.data,
    slug: db.articles.some((a) => a.slug === nextSlug && a.id !== prev.id) ? prev.slug : nextSlug,
    readingTimeMinutes: estimateReadingTimeMinutes(parsed.data.content),
    metaTitle: parsed.data.metaTitle || parsed.data.title.slice(0, 60),
    metaDescription: parsed.data.metaDescription || parsed.data.excerpt.slice(0, 155),
    publishedAt: becamePublished ? now : prev.publishedAt,
    updatedAt: now,
  };
  db.articles[idx] = updated;

  let pushSent = false;
  if (becamePublished && db.settings.autoPushOnArticlePublish) {
    db.pushBroadcasts.unshift({
      id: generateId('pb'),
      title: `Nouvel article : ${updated.title.slice(0, 60)}`,
      body: updated.excerpt.slice(0, 140),
      url: `/blog/${updated.slug}`,
      trigger: 'article_published',
      recipientCount: db.pushSubscribers.length,
      sentAt: now,
      sentBy: req.session!.email,
    });
    pushSent = true;
  }

  recordAudit(req.session!.email, req.session!.role, 'ARTICLE_MODIFIE', `${updated.title} (${updated.status})`);
  await saveDb();
  res.json({ article: updated, pushSent });
});

app.delete('/api/admin/articles/:id', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Article introuvable.' });
    return;
  }
  const [removed] = db.articles.splice(idx, 1);
  recordAudit(req.session!.email, req.session!.role, 'ARTICLE_SUPPRIME', removed.title);
  await saveDb();
  res.json({ ok: true });
});

// --- PORTFOLIO (admin & redactor) ---
const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  client: z.string().trim().min(2).max(120),
  category: z.enum(['site-web', 'logiciel']),
  sector: z.string().trim().min(2).max(100),
  url: z.string().trim().max(500).optional().default('https://example.com'),
  previewMode: z.enum(['iframe', 'interactive-mock', 'screenshot']).optional().default('iframe'),
  screenshotUrl: z.string().trim().min(1).max(500),
  videoDemoUrl: z.string().trim().max(500).optional(),
  shortDescription: z.string().trim().min(10).max(500),
  technologies: z.array(z.string().trim().max(50)).max(12),
  resultsHighlight: z.string().trim().max(200).optional().default('Livraison conforme et optimisée'),
  year: z.string().trim().max(10).optional().default('2026'),
  featured: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(1).max(999).optional().default(10),
  published: z.boolean().optional().default(true),
  frameAllowed: z.boolean().optional(),
});

app.get('/api/admin/projects', requireAuth(['admin', 'redactor']), (_req, res) => {
  const db = getDb();
  res.json([...db.projects].sort((a, b) => a.displayOrder - b.displayOrder));
});

app.post('/api/admin/projects', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.screenshotUrl) || !isSafeHttpUrl(parsed.data.url)) {
    res.status(400).json({ error: parsed.success ? 'URL invalide.' : parsed.error.issues[0]?.message });
    return;
  }
  const db = getDb();
  const project = {
    id: generateId('proj'),
    ...parsed.data,
    frameCheckedAt: new Date().toISOString(),
  };
  db.projects.push(project);
  recordAudit(req.session!.email, req.session!.role, 'PROJET_AJOUTE', project.title);
  await saveDb();
  res.status(201).json(project);
});

app.put('/api/admin/projects/:id', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Projet introuvable.' });
    return;
  }
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.screenshotUrl) || !isSafeHttpUrl(parsed.data.url)) {
    res.status(400).json({ error: parsed.success ? 'URL invalide.' : parsed.error.issues[0]?.message });
    return;
  }
  db.projects[idx] = { ...db.projects[idx], ...parsed.data };
  recordAudit(req.session!.email, req.session!.role, 'PROJET_MODIFIE', parsed.data.title);
  await saveDb();
  res.json(db.projects[idx]);
});

app.delete('/api/admin/projects/:id', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Projet introuvable.' });
    return;
  }
  const [removed] = db.projects.splice(idx, 1);
  recordAudit(req.session!.email, req.session!.role, 'PROJET_SUPPRIME', removed.title);
  await saveDb();
  res.json({ ok: true });
});

// --- MEDIA GALLERY (admin & redactor) ---
const mediaSchema = z.object({
  title: z.string().trim().min(2).max(140),
  alt: z.string().trim().max(200).optional().default(''),
  url: z.string().trim().min(1).max(4_000_000), // Supports compressed WebP data URI or URL
  mediaType: z.enum(['image', 'video']).optional().default('image'),
  collection: z.enum(['production', 'evenement', 'portfolio', 'blog']).optional().default('production'),
  format: z.string().trim().max(16).optional().default('WEBP'),
  sizeKb: z.number().min(1).max(50000).optional().default(120),
});

app.get('/api/admin/media', requireAuth(['admin', 'redactor']), (_req, res) => {
  const db = getDb();
  res.json(db.media);
});

app.post('/api/admin/media', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const parsed = mediaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Média invalide.' });
    return;
  }
  const url = parsed.data.url;
  const isSafeDataImage = /^data:image\/(webp|png|jpeg|avif);base64,[A-Za-z0-9+/=]+$/i.test(url);
  if (!isSafeDataImage && !isSafeHttpUrl(url)) {
    res.status(400).json({ error: 'Seules les URLs HTTP/HTTPS ou images WebP/PNG/JPEG sont autorisées.' });
    return;
  }
  const db = getDb();
  const item = {
    id: generateId('med'),
    ...parsed.data,
    alt: parsed.data.alt || parsed.data.title,
    createdAt: new Date().toISOString(),
  };
  db.media.unshift(item);
  recordAudit(req.session!.email, req.session!.role, 'MEDIA_AJOUTE', item.title);
  await saveDb();
  res.status(201).json(item);
});

app.delete('/api/admin/media/:id', requireAuth(['admin', 'redactor']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.media.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Média introuvable.' });
    return;
  }
  const [removed] = db.media.splice(idx, 1);
  recordAudit(req.session!.email, req.session!.role, 'MEDIA_SUPPRIME', removed.title);
  await saveDb();
  res.json({ ok: true });
});

// --- SERVICES & TARIFFS (admin only) ---
app.get('/api/admin/services', requireAuth(['admin']), (_req, res) => {
  const db = getDb();
  res.json({ services: db.services, pack: db.pack });
});

app.put('/api/admin/services/:id', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.services.findIndex((s) => s.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Service introuvable.' });
    return;
  }
  const body = req.body;
  if (!body || typeof body.title !== 'string' || typeof body.startingPriceLabel !== 'string') {
    res.status(400).json({ error: 'Données de service invalides.' });
    return;
  }
  db.services[idx] = {
    ...db.services[idx],
    title: body.title.trim().slice(0, 160),
    heroTagline: typeof body.heroTagline === 'string' ? body.heroTagline.trim().slice(0, 260) : db.services[idx].heroTagline,
    startingPriceLabel: body.startingPriceLabel.trim().slice(0, 80),
    startingPriceValue: Number.isFinite(Number(body.startingPriceValue))
      ? Number(body.startingPriceValue)
      : db.services[idx].startingPriceValue,
    validityNotice:
      typeof body.validityNotice === 'string' ? body.validityNotice.trim().slice(0, 240) : db.services[idx].validityNotice,
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 2000) : db.services[idx].description,
    pricingTiers: Array.isArray(body.pricingTiers) ? body.pricingTiers : db.services[idx].pricingTiers,
    socialVolets: Array.isArray(body.socialVolets) ? body.socialVolets : db.services[idx].socialVolets,
    bonusHighlights: Array.isArray(body.bonusHighlights) ? body.bonusHighlights : db.services[idx].bonusHighlights,
    supplementaryOptions: Array.isArray(body.supplementaryOptions)
      ? body.supplementaryOptions
      : db.services[idx].supplementaryOptions,
    updatedAt: new Date().toISOString(),
  };
  recordAudit(req.session!.email, req.session!.role, 'TARIFS_MODIFIES', db.services[idx].title);
  await saveDb();
  res.json(db.services[idx]);
});

app.put('/api/admin/pack', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const body = req.body;
  if (!body || typeof body.title !== 'string' || typeof body.priceLabel !== 'string') {
    res.status(400).json({ error: 'Données du pack invalides.' });
    return;
  }
  db.pack = {
    ...db.pack,
    title: body.title.trim().slice(0, 120),
    subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 180) : db.pack.subtitle,
    priceLabel: body.priceLabel.trim().slice(0, 80),
    validityNotice: typeof body.validityNotice === 'string' ? body.validityNotice.trim().slice(0, 220) : db.pack.validityNotice,
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 1200) : db.pack.description,
    volets: Array.isArray(body.volets) ? body.volets : db.pack.volets,
    updatedAt: new Date().toISOString(),
  };
  recordAudit(req.session!.email, req.session!.role, 'PACK_MODIFIE', db.pack.priceLabel);
  await saveDb();
  res.json(db.pack);
});

// --- MESSAGES (admin only) ---
app.get('/api/admin/messages', requireAuth(['admin']), (_req, res) => {
  const db = getDb();
  res.json(db.messages);
});

app.patch('/api/admin/messages/:id', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const msg = db.messages.find((m) => m.id === req.params.id);
  if (!msg) {
    res.status(404).json({ error: 'Message introuvable.' });
    return;
  }
  const schema = z.object({
    status: z.enum(['nouveau', 'traite', 'archive']).optional(),
    internalNotes: z.string().max(1500).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Statut invalide.' });
    return;
  }
  if (parsed.data.status) msg.status = parsed.data.status;
  if (parsed.data.internalNotes !== undefined) msg.internalNotes = parsed.data.internalNotes;
  recordAudit(req.session!.email, req.session!.role, 'MESSAGE_STATUT', `${msg.name} → ${msg.status}`);
  await saveDb();
  res.json(msg);
});

app.delete('/api/admin/messages/:id', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.messages.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Message introuvable.' });
    return;
  }
  const [removed] = db.messages.splice(idx, 1);
  recordAudit(req.session!.email, req.session!.role, 'MESSAGE_SUPPRIME', removed.name);
  await saveDb();
  res.json({ ok: true });
});

// --- PUSH NOTIFICATIONS (admin only) ---
app.get('/api/admin/push', requireAuth(['admin']), (_req, res) => {
  const db = getDb();
  res.json({
    subscribers: db.pushSubscribers,
    broadcasts: db.pushBroadcasts,
    vapidConfigured: Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY),
    autoPushOnArticlePublish: db.settings.autoPushOnArticlePublish,
  });
});

app.post('/api/admin/push/send', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(100),
    body: z.string().trim().min(4).max(240),
    url: z.string().trim().max(300).optional().default('/'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.url)) {
    res.status(400).json({ error: 'Notification invalide.' });
    return;
  }
  const db = getDb();
  const broadcast = {
    id: generateId('pb'),
    title: parsed.data.title,
    body: parsed.data.body,
    url: parsed.data.url,
    trigger: 'manual' as const,
    recipientCount: db.pushSubscribers.length,
    sentAt: new Date().toISOString(),
    sentBy: req.session!.email,
  };
  db.pushBroadcasts.unshift(broadcast);
  recordAudit(
    req.session!.email,
    req.session!.role,
    'NOTIFICATION_PUSH',
    `${broadcast.title} (${broadcast.recipientCount} abonnés)`
  );
  await saveDb();
  res.status(201).json(broadcast);
});

// --- SEO & REDIRECTS (admin only) ---
app.get('/api/admin/seo', requireAuth(['admin']), (_req, res) => {
  const db = getDb();
  res.json({ pageMetas: db.pageMetas, redirects: db.redirects });
});

app.put('/api/admin/seo/meta', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const schema = z.object({
    path: z.string().trim().min(1).max(160),
    title: z.string().trim().min(5).max(120),
    description: z.string().trim().min(10).max(260),
    ogImage: z.string().trim().max(400).optional().default('/src/assets/images/hero_einsof_architecture_1796527856287.jpg'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.ogImage)) {
    res.status(400).json({ error: 'Métadonnées SEO invalides.' });
    return;
  }
  const db = getDb();
  const idx = db.pageMetas.findIndex((p) => p.path === parsed.data.path);
  const now = new Date().toISOString();
  if (idx === -1) {
    db.pageMetas.push({
      path: parsed.data.path,
      label: parsed.data.path,
      title: parsed.data.title,
      description: parsed.data.description,
      ogImage: parsed.data.ogImage,
      updatedAt: now,
    });
  } else {
    db.pageMetas[idx] = { ...db.pageMetas[idx], ...parsed.data, updatedAt: now };
  }
  recordAudit(req.session!.email, req.session!.role, 'SEO_MODIFIE', parsed.data.path);
  await saveDb();
  res.json(db.pageMetas);
});

app.post('/api/admin/seo/redirects', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const schema = z.object({
    fromPath: z.string().trim().startsWith('/').max(180),
    toPath: z.string().trim().min(1).max(300),
    statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !isSafeHttpUrl(parsed.data.toPath)) {
    res.status(400).json({ error: 'Règle de redirection invalide.' });
    return;
  }
  const db = getDb();
  const rule = {
    id: generateId('red'),
    fromPath: parsed.data.fromPath.toLowerCase(),
    toPath: parsed.data.toPath,
    statusCode: parsed.data.statusCode,
    createdAt: new Date().toISOString(),
  };
  db.redirects.unshift(rule);
  recordAudit(req.session!.email, req.session!.role, 'REDIRECTION_CREEE', `${rule.fromPath} → ${rule.toPath}`);
  await saveDb();
  res.status(201).json(rule);
});

app.delete('/api/admin/seo/redirects/:id', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.redirects.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Redirection introuvable.' });
    return;
  }
  const [removed] = db.redirects.splice(idx, 1);
  recordAudit(req.session!.email, req.session!.role, 'REDIRECTION_SUPPRIMEE', removed.fromPath);
  await saveDb();
  res.json({ ok: true });
});

// --- SETTINGS, USERS & AUDIT LOGS (admin only) ---
app.get('/api/admin/settings', requireAuth(['admin']), (_req, res) => {
  const db = getDb();
  res.json({
    settings: db.settings,
    users: db.users.map(sanitizeUser),
    auditLogs: db.auditLogs.slice(0, 40),
  });
});

app.put('/api/admin/settings', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const body = req.body;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Paramètres invalides.' });
    return;
  }
  db.settings = {
    ...db.settings,
    agencyName: typeof body.agencyName === 'string' ? body.agencyName.trim().slice(0, 80) : db.settings.agencyName,
    tagline: typeof body.tagline === 'string' ? body.tagline.trim().slice(0, 160) : db.settings.tagline,
    address: typeof body.address === 'string' ? body.address.trim().slice(0, 200) : db.settings.address,
    city: typeof body.city === 'string' ? body.city.trim().slice(0, 80) : db.settings.city,
    country: typeof body.country === 'string' ? body.country.trim().slice(0, 80) : db.settings.country,
    phone: typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : db.settings.phone,
    whatsappNumber:
      typeof body.whatsappNumber === 'string'
        ? body.whatsappNumber.replace(/[^\d]/g, '').slice(0, 20)
        : db.settings.whatsappNumber,
    whatsappDefaultText:
      typeof body.whatsappDefaultText === 'string'
        ? body.whatsappDefaultText.trim().slice(0, 300)
        : db.settings.whatsappDefaultText,
    email: typeof body.email === 'string' ? body.email.trim().slice(0, 140) : db.settings.email,
    hoursWeek: typeof body.hoursWeek === 'string' ? body.hoursWeek.trim().slice(0, 120) : db.settings.hoursWeek,
    hoursSaturday:
      typeof body.hoursSaturday === 'string' ? body.hoursSaturday.trim().slice(0, 120) : db.settings.hoursSaturday,
    facebookUrl:
      typeof body.facebookUrl === 'string' && isSafeHttpUrl(body.facebookUrl)
        ? body.facebookUrl.trim()
        : db.settings.facebookUrl,
    linkedinUrl:
      typeof body.linkedinUrl === 'string' && isSafeHttpUrl(body.linkedinUrl)
        ? body.linkedinUrl.trim()
        : db.settings.linkedinUrl,
    tiktokUrl:
      typeof body.tiktokUrl === 'string' && isSafeHttpUrl(body.tiktokUrl)
        ? body.tiktokUrl.trim()
        : db.settings.tiktokUrl,
    instagramUrl:
      typeof body.instagramUrl === 'string' && isSafeHttpUrl(body.instagramUrl)
        ? body.instagramUrl.trim()
        : db.settings.instagramUrl,
    autoPushOnArticlePublish:
      typeof body.autoPushOnArticlePublish === 'boolean'
        ? body.autoPushOnArticlePublish
        : db.settings.autoPushOnArticlePublish,
    analyticsEnabled:
      typeof body.analyticsEnabled === 'boolean' ? body.analyticsEnabled : db.settings.analyticsEnabled,
  };
  recordAudit(req.session!.email, req.session!.role, 'PARAMETRES_MODIFIES', 'Coordonnées et options mises à jour');
  await saveDb();
  res.json(db.settings);
});

app.post('/api/admin/users', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const schema = z.object({
    email: z.string().trim().email().max(160),
    name: z.string().trim().min(2).max(100),
    role: z.enum(['admin', 'redactor']),
    password: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Données utilisateur invalides.' });
    return;
  }
  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: 'Un compte avec cette adresse e-mail existe déjà.' });
    return;
  }
  const { hash, salt } = hashPassword(parsed.data.password);
  const created = {
    id: generateId('usr'),
    email,
    name: parsed.data.name,
    role: parsed.data.role,
    twoFactorEnabled: false,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: new Date().toISOString(),
  };
  db.users.push(created);
  recordAudit(req.session!.email, req.session!.role, 'UTILISATEUR_CREE', `${email} (${created.role})`);
  await saveDb();
  res.status(201).json(sanitizeUser(created));
});

app.patch('/api/admin/users/:id/2fa', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ error: 'Utilisateur introuvable.' });
    return;
  }
  user.twoFactorEnabled = Boolean(req.body?.enabled);
  recordAudit(
    req.session!.email,
    req.session!.role,
    '2FA_MODIFIE',
    `${user.email} → ${user.twoFactorEnabled ? 'activée' : 'désactivée'}`
  );
  await saveDb();
  res.json(sanitizeUser(user));
});

app.delete('/api/admin/users/:id', requireAuth(['admin']), async (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Utilisateur introuvable.' });
    return;
  }
  const target = db.users[idx];
  if (target.id === req.session!.sub) {
    res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte actif.' });
    return;
  }
  const adminCount = db.users.filter((u) => u.role === 'admin').length;
  if (target.role === 'admin' && adminCount <= 1) {
    res.status(400).json({ error: 'Au moins un compte administrateur doit rester actif.' });
    return;
  }
  db.users.splice(idx, 1);
  recordAudit(req.session!.email, req.session!.role, 'UTILISATEUR_SUPPRIME', target.email);
  await saveDb();
  res.json({ ok: true });
});

// ========================
// VITE MIDDLEWARE / STATIC SPA
// ========================

async function startServer() {
  // The whole state must be loaded before any request reaches a route.
  await initStore();

  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : undefined,
      },
      appType: 'spa',
    });

    if (disableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript; charset=utf-8').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay {}
`);
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`EINSOF DIGIT server running on http://localhost:${PORT}`);
  });

  // Let in-flight requests finish and pending database writes complete before exiting.
  const shutdown = () => {
    const force = setTimeout(() => process.exit(1), 8000);
    force.unref();
    httpServer.close(async () => {
      await closeStore();
      clearTimeout(force);
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
