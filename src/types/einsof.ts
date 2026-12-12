export type UserRole = 'admin' | 'redactor';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  twoFactorEnabled: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export type ArticleStatus = 'draft' | 'scheduled' | 'published';

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categorySlug: string;
  tags: string[];
  coverImage: string;
  coverAlt: string;
  authorName: string;
  readingTimeMinutes: number;
  status: ArticleStatus;
  scheduledAt?: string;
  publishedAt?: string;
  updatedAt: string;
  metaTitle: string;
  metaDescription: string;
  ogImage?: string;
  views: number;
}

export type ProjectCategory = 'site-web' | 'logiciel';
export type ProjectPreviewMode = 'iframe' | 'interactive-mock' | 'screenshot';

export interface ProjectMockSection {
  eyebrow: string;
  heading: string;
  body: string;
  metricLabel?: string;
  metricValue?: string;
}

export interface Project {
  id: string;
  title: string;
  client: string;
  category: ProjectCategory;
  sector: string;
  url: string;
  previewMode: ProjectPreviewMode;
  screenshotUrl: string;
  videoDemoUrl?: string;
  shortDescription: string;
  technologies: string[];
  resultsHighlight: string;
  year: string;
  featured: boolean;
  displayOrder: number;
  published: boolean;
  frameAllowed?: boolean;
  frameCheckedAt?: string;
  mockSections?: ProjectMockSection[];
}

export interface PricingTier {
  id: string;
  name: string;
  pricePrefix?: string;
  priceAmount: string;
  currency: string;
  period?: string;
  summary: string;
  features: string[];
  highlighted?: boolean;
}

export interface SocialVolet {
  id: string;
  volet: string;
  details: string;
  frequency: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceProcessStep {
  step: string;
  title: string;
  deliverable: string;
  description: string;
}

export interface ServiceRecord {
  id: 'sites-web' | 'logiciels' | 'reseaux-sociaux';
  slug: string;
  title: string;
  shortTitle: string;
  heroTagline: string;
  startingPriceLabel: string;
  startingPriceValue: number;
  validityNotice: string;
  description: string;
  heroImage: string;
  audiences: string[];
  advantages: string[];
  pricingTiers?: PricingTier[];
  socialVolets?: SocialVolet[];
  supplementaryOptions?: string[];
  bonusHighlights: string[];
  processSteps: ServiceProcessStep[];
  faqs: ServiceFaq[];
  updatedAt: string;
}

export interface PackThreeInOne {
  title: string;
  subtitle: string;
  priceLabel: string;
  validityNotice: string;
  description: string;
  volets: {
    code: string;
    title: string;
    description: string;
  }[];
  updatedAt: string;
}

export type MessageStatus = 'nouveau' | 'traite' | 'archive';

export interface ContactMessage {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  message: string;
  status: MessageStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  title: string;
  alt: string;
  url: string;
  mediaType: 'image' | 'video';
  collection: 'production' | 'evenement' | 'portfolio' | 'blog';
  format: string;
  sizeKb: number;
  width?: number;
  height?: number;
  createdAt: string;
}

export interface PushSubscriber {
  id: string;
  endpoint: string;
  p256dh?: string;
  auth?: string;
  deviceLabel: string;
  subscribedAt: string;
}

export interface PushBroadcast {
  id: string;
  title: string;
  body: string;
  url: string;
  trigger: 'manual' | 'article_published';
  recipientCount: number;
  sentAt: string;
  sentBy: string;
}

export interface PageMeta {
  path: string;
  label: string;
  title: string;
  description: string;
  ogImage: string;
  updatedAt: string;
}

export interface RedirectRule {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  target: string;
  timestamp: string;
}

export interface AgencySettings {
  agencyName: string;
  tagline: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  whatsappNumber: string;
  whatsappDefaultText: string;
  email: string;
  hoursWeek: string;
  hoursSaturday: string;
  facebookUrl: string;
  linkedinUrl: string;
  tiktokUrl: string;
  instagramUrl: string;
  autoPushOnArticlePublish: boolean;
  analyticsEnabled: boolean;
}

export interface AnalyticsSummary {
  totalVisits: number;
  visitsChangePct: number;
  sources: { label: string; percentage: number; visits: number }[];
  counts: {
    messagesTotal: number;
    messagesNew: number;
    articlesPublished: number;
    articlesDraft: number;
    projectsPublished: number;
    pushSubscribers: number;
    mediaItems: number;
  };
}

export interface PublicSiteBootstrap {
  settings: AgencySettings;
  services: ServiceRecord[];
  pack: PackThreeInOne;
  categories: Category[];
  pageMetas: PageMeta[];
  vapidPublicKey: string;
}
