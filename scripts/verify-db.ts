/**
 * Round-trip check against the database pointed to by DATABASE_URL.
 *
 * It changes every table in memory, saves, re-reads the rows through an
 * independent query and compares. The exact original state is restored at the
 * end, even when a check fails.
 *
 *   bun run verify:db
 */
import 'dotenv/config';
import assert from 'node:assert/strict';
import { closeStore, getDb, initStore, readStoreSnapshot, saveDb } from '../server/store.ts';
import type { DatabaseSchema } from '../server/seed.ts';

/** Key order and undefined values must not influence comparisons. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    const source = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(source)
        .filter((key) => source[key] !== undefined)
        .sort()
        .map((key) => [key, canonical(source[key])]),
    );
  }
  return value;
}

function firstDifference(a: unknown, b: unknown, path = '$'): string | null {
  if (typeof a !== typeof b) return `${path} : type ${typeof a} ≠ ${typeof b}`;
  if (Array.isArray(a) || Array.isArray(b)) {
    const left = a as unknown[];
    const right = b as unknown[];
    if (left.length !== right.length) return `${path} : ${left.length} ≠ ${right.length} éléments`;
    for (let i = 0; i < left.length; i += 1) {
      const found = firstDifference(left[i], right[i], `${path}[${i}]`);
      if (found) return found;
    }
    return null;
  }
  if (a && b && typeof a === 'object') {
    const left = a as Record<string, unknown>;
    const right = b as Record<string, unknown>;
    for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
      const found = firstDifference(left[key], right[key], `${path}.${key}`);
      if (found) return found;
    }
    return null;
  }
  return a === b ? null : `${path} : ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`;
}

/** Copies the original state back into the live cache, in place. */
function restore(target: DatabaseSchema, original: DatabaseSchema): void {
  const live = target as unknown as Record<string, unknown>;
  const source = original as unknown as Record<string, unknown>;
  for (const key of Object.keys(source)) {
    live[key] = structuredClone(source[key]);
  }
}

function counts(state: DatabaseSchema): Record<string, number> {
  return {
    utilisateurs: state.users.length,
    categories: state.categories.length,
    articles: state.articles.length,
    projets: state.projects.length,
    services: state.services.length,
    messages: state.messages.length,
    medias: state.media.length,
    abonnes_push: state.pushSubscribers.length,
    envois_push: state.pushBroadcasts.length,
    metas: state.pageMetas.length,
    redirections: state.redirects.length,
    journal: state.auditLogs.length,
    visites: state.visitCounter,
  };
}

/** Applies, in memory, the kind of changes the API routes make. */
function mutate(db: DatabaseSchema): void {
  const now = new Date().toISOString();

  db.visitCounter += 7;
  db.settings.tagline += ' [vérification]';
  db.settings.analyticsEnabled = !db.settings.analyticsEnabled;
  db.pack.priceLabel = '1 GNF / mois [vérification]';
  db.pack.volets[0].description += ' [vérification]';

  db.users.push({
    id: 'usr-verify',
    email: 'verify@einsofdigit.gn',
    name: 'Vérification',
    role: 'redactor',
    twoFactorEnabled: true,
    passwordHash: 'f'.repeat(128),
    passwordSalt: 'e'.repeat(32),
    createdAt: now,
  });

  if (db.categories[0]) db.categories[0].description += ' [vérification]';

  db.articles.unshift({
    id: 'art-verify',
    title: 'Article de vérification — àccents & "guillemets"',
    slug: 'article-de-verification',
    excerpt: 'Chapeau de vérification.',
    content: '## Titre\n\nContenu de vérification assez long.',
    categorySlug: db.categories[0]?.slug ?? 'sites-web-seo',
    tags: ['vérification', 'Guinée'],
    coverImage: '/src/assets/images/service_web_design_1796527856668.jpg',
    coverAlt: 'Texte alternatif',
    authorName: 'Vérification',
    readingTimeMinutes: 1,
    status: 'scheduled',
    scheduledAt: now,
    updatedAt: now,
    metaTitle: 'Titre méta de vérification',
    metaDescription: 'Méta-description de vérification.',
    ogImage: '/src/assets/images/og-verification.jpg',
    views: 3,
  });
  if (db.articles[1]) db.articles[1].views += 1;
  db.articles.pop();

  db.projects.push({
    id: 'proj-verify',
    title: 'Projet de vérification',
    client: 'Client Vérification',
    category: 'logiciel',
    sector: 'Vérification',
    url: 'https://example.com',
    previewMode: 'screenshot',
    screenshotUrl: '/src/assets/images/portfolio_bank_preview_1796527858858.jpg',
    videoDemoUrl: 'https://example.com/demo.mp4',
    shortDescription: 'Description courte de vérification.',
    technologies: ['TypeScript', 'PostgreSQL'],
    resultsHighlight: 'Résultat de vérification',
    year: '2026',
    featured: false,
    displayOrder: 999,
    published: false,
    frameCheckedAt: now,
    mockSections: [{ eyebrow: 'Sur-titre', heading: 'Titre', body: 'Texte', metricValue: '12' }],
  });
  if (db.projects.length > 1) db.projects.unshift(db.projects.pop() as DatabaseSchema['projects'][number]);

  if (db.services[0]) {
    db.services[0].startingPriceLabel = 'À partir de 1 GNF [vérification]';
    db.services[0].startingPriceValue = 1.5;
    db.services[0].pricingTiers?.[0]?.features.push('Option de vérification');
  }

  db.messages.unshift({
    id: 'msg-verify',
    name: 'Vérification',
    company: '',
    email: 'verify@example.com',
    phone: '+224 000 00 00 00',
    service: 'Vérification',
    budget: 'À définir',
    message: 'Message de vérification.',
    status: 'nouveau',
    internalNotes: 'Note interne de vérification',
    createdAt: now,
  });

  db.media.unshift({
    id: 'med-verify',
    title: 'Média de vérification',
    alt: 'Texte alternatif',
    url: `data:image/webp;base64,${'QkVGSU5H'.repeat(2000)}`,
    mediaType: 'image',
    collection: 'blog',
    format: 'WEBP',
    sizeKb: 10,
    width: 1280,
    height: 720,
    createdAt: now,
  });

  db.pushSubscribers.unshift({
    id: 'sub-verify',
    endpoint: 'https://example.com/push/verify',
    p256dh: 'BPclé-de-vérification',
    auth: 'secret-vérification',
    deviceLabel: 'Vérification',
    subscribedAt: now,
  });

  db.pushBroadcasts.unshift({
    id: 'pb-verify',
    title: 'Vérification',
    body: 'Message de vérification',
    url: '/',
    trigger: 'manual',
    recipientCount: 1,
    sentAt: now,
    sentBy: 'verify@einsofdigit.gn',
  });

  db.pageMetas.push({
    path: '/verification',
    label: 'Vérification',
    title: 'Titre de vérification',
    description: 'Description de vérification.',
    ogImage: '/src/assets/images/og-verification.jpg',
    updatedAt: now,
  });
  if (db.pageMetas[0]) db.pageMetas[0].title += ' [vérification]';

  db.redirects.unshift({
    id: 'red-verify',
    fromPath: '/verification',
    toPath: '/',
    statusCode: 302,
    createdAt: now,
  });
  db.redirects.pop();

  db.auditLogs.unshift({
    id: 'log-verify',
    actorEmail: 'verify@einsofdigit.gn',
    actorRole: 'admin',
    action: 'VERIFICATION',
    target: 'Cible de vérification',
    timestamp: now,
  });
}

async function main(): Promise<void> {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL doit être défini (.env) pour cette vérification.');
  const started = Date.now();
  await initStore();
  const db = getDb();
  const original = structuredClone(db);
  console.log(`Chargement : ${Date.now() - started} ms`);
  console.log('État initial :', JSON.stringify(counts(db)));

  mutate(db);

  let failure: unknown = null;
  try {
    let step = Date.now();
    assert.equal(await saveDb(), true, 'la première écriture doit réussir');
    console.log(`Écriture (toutes les tables modifiées) : ${Date.now() - step} ms`);

    const difference = firstDifference(canonical(db), canonical(await readStoreSnapshot()));
    assert.equal(difference, null, `état relu ≠ état en mémoire : ${difference}`);
    console.log('Relecture indépendante : identique à l’état en mémoire.');

    step = Date.now();
    assert.equal(await saveDb(), true, 'une sauvegarde sans changement doit réussir');
    console.log(`Sauvegarde sans changement : ${Date.now() - step} ms`);
  } catch (err) {
    failure = err;
  }

  // Toujours restaurer l'état d'origine, même après un échec.
  restore(db, original);
  const restoredOk = await saveDb();
  const restored = await readStoreSnapshot();
  const difference = firstDifference(canonical(original), canonical(restored));
  console.log('État final :', JSON.stringify(counts(restored ?? original)));
  await closeStore();

  if (failure) {
    console.error('ÉCHEC :', (failure as Error).message);
    process.exit(1);
  }
  assert.equal(restoredOk, true, 'la restauration doit réussir');
  assert.equal(difference, null, `état restauré ≠ état d'origine : ${difference}`);
  console.log(`OK — écriture, relecture et restauration vérifiées en ${Date.now() - started} ms.`);
}

main().catch((err) => {
  console.error('ÉCHEC :', (err as Error).message);
  process.exit(1);
});
