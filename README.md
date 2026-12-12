# EINSOF DIGIT — site corporate

Site vitrine et tableau de bord d'administration de l'agence EINSOF DIGIT (Conakry) :
pages services avec grilles tarifaires, portfolio à aperçu interactif, blog, formulaire
de contact, PWA installable, back-office (contenus, tarifs, messages, SEO, comptes).

## Stack

- **Front-end** : React 19, Vite 8, Tailwind CSS 4, Motion, Three.js, React Router 7, vite-plugin-pwa
- **Back-end** : Express 4, Zod
- **Persistance** : PostgreSQL (via `pg`), ou fichier JSON local si `DATABASE_URL` est absent

## Prérequis

- Node.js ≥ 20.19 (ou Bun)
- Une base PostgreSQL — facultative en développement local

## Installation

```bash
bun install              # ou : npm install
cp .env.example .env     # puis renseigner les variables nécessaires
```

## Lancer

```bash
bun run dev                              # développement : API + Vite (HMR) sur http://localhost:3000
bun run build                            # build de production dans dist/
NODE_ENV=production bun run start        # production : sert dist/ et l'API
```

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Chaîne de connexion PostgreSQL. Absente : repli sur `data/einsof-db.json`. |
| `SESSION_SECRET` | Signature des sessions administrateur. **Obligatoire en production.** |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Identifiants administrateur imposés par l'environnement. **À définir avant la première mise en ligne.** |
| `PORT` | Port d'écoute, `3000` par défaut. |
| `APP_URL` | Adresse publique du site (sitemap, URL canoniques). |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Notifications push. |
| `RESEND_API_KEY`, `CONTACT_NOTIFY_EMAIL` | E-mail de notification à chaque demande de contact. |

## Base de données

Au démarrage, le serveur crée les tables manquantes, charge l'intégralité de l'état en
mémoire, puis traite les requêtes sur ces objets. Chaque sauvegarde calcule l'écart avec
le dernier état écrit et n'envoie que les lignes ajoutées, modifiées, déplacées ou
supprimées, en une seule requête atomique.

| Table | Contenu |
| --- | --- |
| `users` | Comptes administrateur et rédacteur (empreintes scrypt) |
| `settings`, `pack`, `site_counters` | Coordonnées de l'agence, pack 3-en-1, compteurs |
| `services`, `categories` | Offres, grilles tarifaires, catégories du blog |
| `projects`, `media` | Réalisations du portfolio, galerie média |
| `articles`, `page_metas`, `redirects` | Blog, métadonnées SEO, redirections |
| `messages` | Demandes de contact et de devis |
| `push_subscribers`, `push_broadcasts` | Abonnés et historique des notifications |
| `audit_logs` | Journal des actions d'administration |

Une base vide est remplie avec `server/seed.ts`. **Ce contenu est un contenu de
démonstration** (réalisations, messages, statistiques) à remplacer avant la mise en ligne.

```bash
bun run verify:db   # écrit dans chaque table, relit, puis restaure l'état exact
```

## Tests

```bash
bun run lint   # type-check (tsc --noEmit)
bun run test   # tests unitaires (utilitaires, correspondance modèle ↔ tables)
```

## Déploiement

Le serveur est un processus Node persistant : il garde l'état en mémoire et écrit dans
PostgreSQL. Il ne peut donc pas fonctionner sur une plateforme sans serveur (serverless).

1. `bun install` (toutes les dépendances, `tsx` compris)
2. `bun run build`
3. `NODE_ENV=production bun run start`
4. Définir sur l'hébergeur : `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD`, `APP_URL`

## Structure

```
server.ts                 API Express, sitemap, robots.txt, serveur statique
server/
  store.ts                état en mémoire, choix PostgreSQL / fichier JSON
  store-postgres.ts       schéma, chargement, écriture différentielle
  seed.ts                 contenu initial
  security.ts             empreintes, jetons de session, limitation de débit
src/                      application React (pages publiques, composants, admin)
public/                   icônes PWA
scripts/verify-db.ts      vérification de la persistance
```
