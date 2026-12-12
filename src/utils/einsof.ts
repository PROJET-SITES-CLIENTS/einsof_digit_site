/**
 * Pure domain utilities for EINSOF DIGIT.
 * Decoupled from React/DOM so they can be verified deterministically with node:test.
 */

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function formatGnf(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '0 GNF';
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} GNF`;
}

export function estimateReadingTimeMinutes(markdown: string): number {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`>\-\[\]()]/g, ' ')
    .trim();
  if (!cleaned) return 1;
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 210));
}

export interface TocHeading {
  id: string;
  level: 2 | 3;
  text: string;
}

export function extractMarkdownToc(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const seen = new Map<string, number>();
  const lines = markdown.split(/\r?\n/);

  for (const line of lines) {
    const m = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!m) continue;
    const level = m[1].length as 2 | 3;
    const text = m[2].replace(/[*_`]/g, '').trim();
    if (!text) continue;
    const base = slugify(text) || 'section';
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    headings.push({ id, level, text });
  }

  return headings;
}

export function isSafeHttpUrl(raw: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/')) {
    // Allow internal root-relative paths, disallow protocol-relative "//evil.com"
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return true;
  }

  // IPv4 literal check
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }

  // IPv6 ULA / link-local
  if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:')) {
    return true;
  }

  return false;
}

export interface SeoAuditResult {
  titleLength: number;
  titleStatus: 'optimal' | 'short' | 'too_long';
  descriptionLength: number;
  descriptionStatus: 'optimal' | 'short' | 'too_long';
}

export function evaluateSeoMeta(title: string, description: string): SeoAuditResult {
  const tLen = title.trim().length;
  const dLen = description.trim().length;
  return {
    titleLength: tLen,
    titleStatus: tLen > 60 ? 'too_long' : tLen < 25 ? 'short' : 'optimal',
    descriptionLength: dLen,
    descriptionStatus: dLen > 155 ? 'too_long' : dLen < 90 ? 'short' : 'optimal',
  };
}

export interface CarouselCardPose {
  x: number;
  y: number;
  z: number;
  rotateY: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isFront: boolean;
}

/**
 * Computes GPU-compositable circular orbital coordinates for each card in the
 * horizontal rotating showcase carousel (Section 2.3).
 */
export function computeCarouselCardTransform(
  index: number,
  total: number,
  angleDeg: number,
  radiusX = 430,
  radiusZ = 220
): CarouselCardPose {
  if (total <= 0) {
    return { x: 0, y: 0, z: 0, rotateY: 0, scale: 1, opacity: 1, zIndex: 10, isFront: true };
  }
  const step = 360 / total;
  const deg = (index * step + angleDeg) % 360;
  const normalizedDeg = ((deg + 540) % 360) - 180; // [-180, 180)
  const rad = (normalizedDeg * Math.PI) / 180;

  const x = Math.sin(rad) * radiusX;
  const z = (Math.cos(rad) - 1) * radiusZ; // 0 at front, -2*radiusZ at back
  const depth = (Math.cos(rad) + 1) / 2; // 1 at front, 0 at back
  const y = (1 - depth) * 18; // subtle graceful arc
  const rotateY = -Math.sin(rad) * 26;
  const scale = 0.72 + depth * 0.28;
  const opacity = 0.22 + depth * 0.78;
  const zIndex = Math.round(depth * 100);
  const isFront = Math.abs(normalizedDeg) < step * 0.45;

  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    z: Number(z.toFixed(2)),
    rotateY: Number(rotateY.toFixed(2)),
    scale: Number(scale.toFixed(3)),
    opacity: Number(opacity.toFixed(3)),
    zIndex,
    isFront,
  };
}

export function buildCsvRow(cells: (string | number | undefined | null)[]): string {
  return cells
    .map((cell) => {
      const str = String(cell ?? '');
      // Neutralize spreadsheet formula injection
      const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    })
    .join(',');
}

export function formatDateFr(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}
