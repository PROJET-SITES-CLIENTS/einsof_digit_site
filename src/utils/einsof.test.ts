import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsvRow,
  computeCarouselCardTransform,
  estimateReadingTimeMinutes,
  evaluateSeoMeta,
  extractMarkdownToc,
  formatGnf,
  isPrivateOrLocalHost,
  isSafeHttpUrl,
  slugify,
} from './einsof';

test('slugify removes accents, spaces and uppercase for clean SEO URLs', () => {
  assert.equal(slugify('Création de site web à Conakry !'), 'creation-de-site-web-a-conakry');
  assert.equal(slugify('Réseaux Sociaux & Publicité 2026'), 'reseaux-sociaux-publicite-2026');
});

test('formatGnf formats Guinean Franc amounts with non-breaking spaces', () => {
  assert.equal(formatGnf(1500000), '1 500 000 GNF');
  assert.equal(formatGnf(30000000), '30 000 000 GNF');
  assert.equal(formatGnf(-50), '0 GNF');
});

test('estimateReadingTimeMinutes returns at least 1 minute and scales by word count', () => {
  assert.equal(estimateReadingTimeMinutes('Bonjour Conakry'), 1);
  const longText = Array.from({ length: 450 }, () => 'digital').join(' ');
  assert.equal(estimateReadingTimeMinutes(longText), 3);
});

test('extractMarkdownToc extracts H2 and H3 headings with deduplicated ids', () => {
  const md = [
    '# Titre H1 ignoré',
    '## Stratégie SEO',
    '### Mots-clés locaux',
    '## Stratégie SEO',
  ].join('\n');
  const toc = extractMarkdownToc(md);
  assert.equal(toc.length, 3);
  assert.deepEqual(toc[0], { id: 'strategie-seo', level: 2, text: 'Stratégie SEO' });
  assert.deepEqual(toc[1], { id: 'mots-cles-locaux', level: 3, text: 'Mots-clés locaux' });
  assert.deepEqual(toc[2], { id: 'strategie-seo-2', level: 2, text: 'Stratégie SEO' });
});

test('isSafeHttpUrl blocks javascript:, data:, and protocol-relative URLs', () => {
  assert.equal(isSafeHttpUrl('https://einsofdigit.gn'), true);
  assert.equal(isSafeHttpUrl('/services/sites-web'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('//evil.example.com'), false);
});

test('isPrivateOrLocalHost blocks loopback, RFC1918 and cloud metadata endpoints', () => {
  assert.equal(isPrivateOrLocalHost('localhost'), true);
  assert.equal(isPrivateOrLocalHost('127.0.0.1'), true);
  assert.equal(isPrivateOrLocalHost('169.254.169.254'), true);
  assert.equal(isPrivateOrLocalHost('10.0.1.4'), true);
  assert.equal(isPrivateOrLocalHost('172.16.5.2'), true);
  assert.equal(isPrivateOrLocalHost('192.168.1.10'), true);
  assert.equal(isPrivateOrLocalHost('einsofdigit.gn'), false);
});

test('evaluateSeoMeta enforces CDC limits (title <= 60, description <= 155)', () => {
  const ok = evaluateSeoMeta(
    'Création site web Conakry | EINSOF DIGIT',
    'Agence digitale à Conakry : création de sites web full stack dès 1 500 000 GNF avec tableau de bord d’administration et SEO complet.'
  );
  assert.equal(ok.titleStatus, 'optimal');
  assert.equal(ok.descriptionStatus, 'optimal');

  const long = evaluateSeoMeta('A'.repeat(65), 'B'.repeat(165));
  assert.equal(long.titleStatus, 'too_long');
  assert.equal(long.descriptionStatus, 'too_long');
});

test('computeCarouselCardTransform places front card at center with scale 1 and highest zIndex', () => {
  const front = computeCarouselCardTransform(0, 6, 0);
  const back = computeCarouselCardTransform(3, 6, 0);
  assert.equal(front.isFront, true);
  assert.equal(front.x, 0);
  assert.equal(front.scale, 1);
  assert.ok(front.zIndex > back.zIndex);
  assert.ok(front.opacity > back.opacity);
});

test('buildCsvRow neutralizes spreadsheet formula injection and escapes quotes', () => {
  const row = buildCsvRow(['=SUM(A1:A2)', 'Mamadou "Diallo"', '1 500 000 GNF']);
  assert.equal(row, '"\'=SUM(A1:A2)","Mamadou ""Diallo""","1 500 000 GNF"');
});
