import pg, { type Pool as PgPool } from 'pg';
import { createSeedDatabase, type DatabaseSchema } from './seed.ts';
import type { AgencySettings, PackThreeInOne } from '../src/types/einsof.ts';

const { Pool, types } = pg;

// timestamptz values come back as ISO strings so the in-memory model keeps its original shape.
types.setTypeParser(1184, (value: string) => new Date(value).toISOString());

type Row = Record<string, unknown>;

export type CellKind = 'text' | 'int' | 'bigint' | 'numeric' | 'bool' | 'time' | 'json';

interface FieldSpec {
  key: string;
  kind: CellKind;
  /** Column name when it differs from the snake_case form of `key`. */
  col?: string;
}

interface TableSql {
  create: string;
  select: string;
  upsert: string;
  move: string | null;
  remove: string;
}

export interface TableSpec {
  table: string;
  /** Property identifying a row; it maps to the primary key. */
  key: string;
  keyKind: 'text' | 'integer';
  /** Ordered tables mirror the array order of the in-memory model through a position column. */
  ordered: boolean;
  /** False when the key only exists on a wrapper row (singletons). */
  keyStored: boolean;
  pick: (db: DatabaseSchema) => Row[];
  fields: FieldSpec[];
  sql: TableSql;
}

const SQL_TYPE: Record<CellKind, string> = {
  text: 'text',
  int: 'integer',
  bigint: 'bigint',
  numeric: 'numeric',
  bool: 'boolean',
  time: 'timestamptz',
  json: 'jsonb',
};

const columnName = (key: string): string =>
  key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

/** Converts an in-memory value into the text sent to PostgreSQL inside an array parameter. */
export function toCell(kind: CellKind, value: unknown): string | null {
  if (value === undefined || value === null) return null;
  switch (kind) {
    case 'text':
      return String(value);
    case 'int':
    case 'bigint': {
      const number = Number(value);
      return Number.isFinite(number) ? String(Math.trunc(number)) : null;
    }
    case 'numeric': {
      const number = Number(value);
      return Number.isFinite(number) ? String(number) : null;
    }
    case 'bool':
      return value ? 'true' : 'false';
    case 'time': {
      const date = new Date(value as string);
      return Number.isNaN(date.getTime()) ? null : date.toISOString();
    }
    case 'json':
      return JSON.stringify(value) ?? null;
  }
  return null;
}

/** Converts a value read from PostgreSQL into its in-memory form. */
export function fromCell(kind: CellKind, value: unknown): unknown {
  if (value === null || value === undefined) return undefined;
  if (kind === 'int' || kind === 'bigint' || kind === 'numeric') {
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
  }
  if (kind === 'bool') return typeof value === 'string' ? value === 'true' : Boolean(value);
  return value;
}

function buildSql(spec: {
  table: string;
  key: string;
  keyKind: 'text' | 'integer';
  ordered: boolean;
  fields: FieldSpec[];
}): TableSql {
  const q = (name: string) => `"${name}"`;
  const table = q(spec.table);
  const keyCol = columnName(spec.key);
  const cols = spec.fields.map((field) => field.col ?? columnName(field.key));
  const casts = spec.fields.map((field) => SQL_TYPE[field.kind]);
  const keyCast = spec.keyKind === 'integer' ? 'integer' : 'text';
  const stored = spec.ordered ? ['position', keyCol, ...cols] : [keyCol, ...cols];
  const storedCasts = spec.ordered ? ['integer', keyCast, ...casts] : [keyCast, ...casts];

  for (const name of [spec.table, ...stored]) {
    if (!/^[a-z0-9_]+$/.test(name)) {
      throw new Error(`Nom SQL inattendu pour la table ${spec.table} : ${name}`);
    }
  }

  const definitions = [
    `${q(keyCol)} ${keyCast} PRIMARY KEY`,
    ...(spec.ordered ? [`${q('position')} integer NOT NULL DEFAULT 0`] : []),
    ...cols.map((col, index) => `${q(col)} ${casts[index]}`),
  ];

  return {
    create: `CREATE TABLE IF NOT EXISTS ${table} (\n  ${definitions.join(',\n  ')}\n)`,
    select: `SELECT ${[keyCol, ...cols].map(q).join(', ')} FROM ${table}${
      spec.ordered ? ` ORDER BY ${q('position')}` : ''
    }`,
    upsert: [
      `INSERT INTO ${table} (${stored.map(q).join(', ')})`,
      `SELECT ${stored.map((col, index) => `u.${q(col)}::${storedCasts[index]}`).join(', ')}`,
      `FROM unnest(${stored.map((_, index) => `$${index + 1}::text[]`).join(', ')}) AS u(${stored
        .map(q)
        .join(', ')})`,
      `ON CONFLICT (${q(keyCol)}) DO UPDATE SET`,
      stored.map((col) => `${q(col)} = EXCLUDED.${q(col)}`).join(', '),
    ].join('\n'),
    move: spec.ordered
      ? [
          `UPDATE ${table} SET ${q('position')} = u.${q('position')}::integer`,
          `FROM unnest($1::text[], $2::text[]) AS u(${q(spec.key)}, ${q('position')})`,
          `WHERE ${table}.${q(keyCol)} = u.${q(spec.key)}::${keyCast}`,
        ].join('\n')
      : null,
    remove: `DELETE FROM ${table} WHERE ${q(keyCol)} = ANY($1::${keyCast}[])`,
  };
}

function table(
  name: string,
  pick: (db: DatabaseSchema) => unknown[],
  fields: FieldSpec[],
  overrides: Partial<Pick<TableSpec, 'key' | 'keyKind' | 'ordered' | 'keyStored'>> = {},
): TableSpec {
  const spec: TableSpec = {
    table: name,
    key: 'id',
    keyKind: 'text',
    ordered: true,
    keyStored: true,
    pick: (db) => pick(db) as Row[],
    fields,
    sql: undefined as unknown as TableSql,
    ...overrides,
  };
  spec.sql = buildSql(spec);
  return spec;
}

const text = (key: string): FieldSpec => ({ key, kind: 'text' });
const int = (key: string): FieldSpec => ({ key, kind: 'int' });
const bool = (key: string): FieldSpec => ({ key, kind: 'bool' });
const time = (key: string): FieldSpec => ({ key, kind: 'time' });
const json = (key: string): FieldSpec => ({ key, kind: 'json' });

/** One table per entity, in the order they are loaded and written. */
export const TABLE_SPECS: TableSpec[] = [
  table('users', (db) => db.users, [
    text('email'),
    text('name'),
    text('role'),
    bool('twoFactorEnabled'),
    text('passwordHash'),
    text('passwordSalt'),
    time('createdAt'),
    time('lastLoginAt'),
  ]),
  table('categories', (db) => db.categories, [text('name'), text('slug'), text('description')]),
  table('articles', (db) => db.articles, [
    text('title'),
    text('slug'),
    text('excerpt'),
    text('content'),
    text('categorySlug'),
    json('tags'),
    text('coverImage'),
    text('coverAlt'),
    text('authorName'),
    int('readingTimeMinutes'),
    text('status'),
    time('scheduledAt'),
    time('publishedAt'),
    time('updatedAt'),
    text('metaTitle'),
    text('metaDescription'),
    text('ogImage'),
    int('views'),
  ]),
  table('projects', (db) => db.projects, [
    text('title'),
    text('client'),
    text('category'),
    text('sector'),
    text('url'),
    text('previewMode'),
    text('screenshotUrl'),
    text('videoDemoUrl'),
    text('shortDescription'),
    json('technologies'),
    text('resultsHighlight'),
    text('year'),
    bool('featured'),
    int('displayOrder'),
    bool('published'),
    bool('frameAllowed'),
    time('frameCheckedAt'),
    json('mockSections'),
  ]),
  table('services', (db) => db.services, [
    text('slug'),
    text('title'),
    text('shortTitle'),
    text('heroTagline'),
    text('startingPriceLabel'),
    { key: 'startingPriceValue', kind: 'numeric' },
    text('validityNotice'),
    text('description'),
    text('heroImage'),
    json('audiences'),
    json('advantages'),
    json('pricingTiers'),
    json('socialVolets'),
    json('supplementaryOptions'),
    json('bonusHighlights'),
    json('processSteps'),
    json('faqs'),
    time('updatedAt'),
  ]),
  table(
    'pack',
    (db) => [{ id: 1, ...(db.pack as unknown as Row) }],
    [
      text('title'),
      text('subtitle'),
      text('priceLabel'),
      text('validityNotice'),
      text('description'),
      json('volets'),
      time('updatedAt'),
    ],
    { keyKind: 'integer', ordered: false, keyStored: false },
  ),
  table('messages', (db) => db.messages, [
    text('name'),
    text('company'),
    text('email'),
    text('phone'),
    text('service'),
    text('budget'),
    text('message'),
    text('status'),
    text('internalNotes'),
    time('createdAt'),
  ]),
  table('media', (db) => db.media, [
    text('title'),
    text('alt'),
    text('url'),
    text('mediaType'),
    text('collection'),
    text('format'),
    int('sizeKb'),
    int('width'),
    int('height'),
    time('createdAt'),
  ]),
  table('push_subscribers', (db) => db.pushSubscribers, [
    text('endpoint'),
    text('p256dh'),
    text('auth'),
    text('deviceLabel'),
    time('subscribedAt'),
  ]),
  table('push_broadcasts', (db) => db.pushBroadcasts, [
    text('title'),
    text('body'),
    text('url'),
    text('trigger'),
    int('recipientCount'),
    time('sentAt'),
    text('sentBy'),
  ]),
  table(
    'page_metas',
    (db) => db.pageMetas,
    [text('label'), text('title'), text('description'), text('ogImage'), time('updatedAt')],
    { key: 'path' },
  ),
  table('redirects', (db) => db.redirects, [
    text('fromPath'),
    text('toPath'),
    int('statusCode'),
    time('createdAt'),
  ]),
  table('audit_logs', (db) => db.auditLogs, [
    text('actorEmail'),
    text('actorRole'),
    text('action'),
    text('target'),
    { key: 'timestamp', kind: 'time', col: 'created_at' },
  ]),
  table(
    'settings',
    (db) => [{ id: 1, ...(db.settings as unknown as Row) }],
    [
      text('agencyName'),
      text('tagline'),
      text('address'),
      text('city'),
      text('country'),
      text('phone'),
      text('whatsappNumber'),
      text('whatsappDefaultText'),
      text('email'),
      text('hoursWeek'),
      text('hoursSaturday'),
      text('facebookUrl'),
      text('linkedinUrl'),
      text('tiktokUrl'),
      text('instagramUrl'),
      bool('autoPushOnArticlePublish'),
      bool('analyticsEnabled'),
    ],
    { keyKind: 'integer', ordered: false, keyStored: false },
  ),
  table(
    'site_counters',
    (db) => [{ name: 'visit_counter', value: db.visitCounter }],
    [{ key: 'value', kind: 'bigint' }],
    { key: 'name', ordered: false },
  ),
];

interface SyncedRow {
  sig: string;
  pos: number;
}

interface PlanPart {
  spec: TableSpec;
  inserts: (string | null)[][];
  moves: { key: string; position: number }[];
  deletes: string[];
}

interface Plan {
  parts: PlanPart[];
}

const transpose = (rows: (string | null)[][]): (string | null)[][] =>
  rows[0].map((_, column) => rows.map((row) => row[column]));

/** Offsets the $n placeholders of a statement so it can follow other ones. */
const shiftPlaceholders = (sql: string, offset: number): string =>
  sql.replace(/\$(\d+)/g, (_, index: string) => `$${Number(index) + offset}`);

const RESYNC_DELAY_MS = 5000;

/**
 * PostgreSQL persistence for the in-memory database.
 *
 * The whole state is loaded once at startup; each save diffs the in-memory
 * objects against what was last written and upserts, moves or deletes only the
 * rows that changed, in one atomic statement.
 */
export class PostgresStore {
  private readonly pool: PgPool;
  private readonly synced = new Map<TableSpec, Map<string, SyncedRow>>();
  private readonly warned = new Set<string>();
  private chain: Promise<void> = Promise.resolve();
  private resyncTimer: NodeJS.Timeout | null = null;
  private state: DatabaseSchema | null = null;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      max: 4,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    });
    this.pool.on('error', (err) =>
      console.error('[store] Connexion PostgreSQL inutilisée perdue :', err.message),
    );
  }

  /** Creates the schema if needed, then loads the state (seeding an empty database). */
  async open(): Promise<DatabaseSchema> {
    await this.pool.query(`${TABLE_SPECS.map((spec) => spec.sql.create).join(';\n')};`);
    const state = await this.load();
    if (state.settings.agencyName) {
      this.markSynced(state);
      return state;
    }
    const seeded = createSeedDatabase();
    this.state = seeded;
    await this.save(seeded);
    return seeded;
  }

  /** Reads every table into a state object independent of the in-memory cache. */
  async load(): Promise<DatabaseSchema> {
    // One round trip: every table is read by a single multi-statement query.
    const results = await this.queryAll(TABLE_SPECS.map((spec) => spec.sql.select).join(';\n'));
    const rowsByTable = new Map<string, Row[]>();
    TABLE_SPECS.forEach((spec, index) => {
      rowsByTable.set(
        spec.table,
        results[index].rows.map((row) => {
          const obj: Row = {};
          spec.fields.forEach((field) => {
            const value = fromCell(field.kind, row[field.col ?? columnName(field.key)]);
            if (value !== undefined) obj[field.key] = value;
          });
          if (spec.keyStored) obj[spec.key] = row[columnName(spec.key)];
          return obj;
        }),
      );
    });
    const all = (name: string): Row[] => rowsByTable.get(name) ?? [];
    const one = (name: string): Row => ({ ...all(name)[0] });
    return {
      users: all('users') as unknown as DatabaseSchema['users'],
      categories: all('categories') as unknown as DatabaseSchema['categories'],
      articles: all('articles') as unknown as DatabaseSchema['articles'],
      projects: all('projects') as unknown as DatabaseSchema['projects'],
      services: all('services') as unknown as DatabaseSchema['services'],
      pack: one('pack') as unknown as PackThreeInOne,
      messages: all('messages') as unknown as DatabaseSchema['messages'],
      media: all('media') as unknown as DatabaseSchema['media'],
      pushSubscribers: all('push_subscribers') as unknown as DatabaseSchema['pushSubscribers'],
      pushBroadcasts: all('push_broadcasts') as unknown as DatabaseSchema['pushBroadcasts'],
      pageMetas: all('page_metas') as unknown as DatabaseSchema['pageMetas'],
      redirects: all('redirects') as unknown as DatabaseSchema['redirects'],
      auditLogs: all('audit_logs') as unknown as DatabaseSchema['auditLogs'],
      settings: one('settings') as unknown as AgencySettings,
      visitCounter: Number(one('site_counters').value ?? 0),
    };
  }

  /** Persists the given state. Never rejects: resolves false when the write failed. */
  save(state: DatabaseSchema): Promise<boolean> {
    this.state = state;
    const plan = this.buildPlan(state);
    if (plan.parts.length === 0) return Promise.resolve(true);
    if (this.resyncTimer) {
      clearTimeout(this.resyncTimer);
      this.resyncTimer = null;
    }
    // Jobs are chained so that concurrent saves reach PostgreSQL in call order.
    const run = this.chain.then(
      () => this.run(plan),
      () => this.run(plan),
    );
    this.chain = run.then(
      () => undefined,
      () => undefined,
    );
    return run.then(
      () => true,
      (err) => {
        console.error(
          '[store] Écriture PostgreSQL impossible, resynchronisation programmée :',
          (err as Error).message,
        );
        this.synced.clear();
        this.scheduleResync();
        return false;
      },
    );
  }

  /** Waits for pending writes, then releases the connections. */
  async close(): Promise<void> {
    if (this.resyncTimer) {
      clearTimeout(this.resyncTimer);
      this.resyncTimer = null;
    }
    await this.chain;
    await this.pool.end();
  }

  private scheduleResync(): void {
    if (this.resyncTimer) return;
    this.resyncTimer = setTimeout(() => {
      this.resyncTimer = null;
      void this.resync();
    }, RESYNC_DELAY_MS);
    this.resyncTimer.unref();
  }

  /**
   * After a failed write the database content is unknown: it is re-read to
   * rebuild the diff baseline, then the whole current state is saved again.
   */
  private async resync(): Promise<void> {
    try {
      this.markSynced(await this.load());
    } catch (err) {
      console.error('[store] Lecture PostgreSQL impossible :', (err as Error).message);
      this.scheduleResync();
      return;
    }
    if (this.state) await this.save(this.state);
  }

  private signature(spec: TableSpec, row: Row): string {
    return JSON.stringify(spec.fields.map((field) => toCell(field.kind, row[field.key])));
  }

  private markSynced(state: DatabaseSchema): void {
    this.synced.clear();
    for (const spec of TABLE_SPECS) {
      const known = new Map<string, SyncedRow>();
      spec.pick(state).forEach((row, pos) => {
        known.set(String(row[spec.key]), { sig: this.signature(spec, row), pos });
      });
      this.synced.set(spec, known);
    }
  }

  private buildPlan(state: DatabaseSchema): Plan {
    const parts: PlanPart[] = [];
    for (const spec of TABLE_SPECS) {
      let known = this.synced.get(spec);
      if (!known) {
        known = new Map<string, SyncedRow>();
        this.synced.set(spec, known);
      }
      const rows = spec.pick(state);
      const seen = new Set<string>();
      const inserts: (string | null)[][] = [];
      const moves: { key: string; position: number }[] = [];
      rows.forEach((row, index) => {
        const key = String(row[spec.key]);
        seen.add(key);
        const cells = spec.fields.map((field) => toCell(field.kind, row[field.key]));
        const sig = JSON.stringify(cells);
        const previous = known.get(key);
        if (!previous || previous.sig !== sig) {
          inserts.push(spec.ordered ? [String(index), key, ...cells] : [key, ...cells]);
          known.set(key, { sig, pos: index });
        } else if (previous.pos !== index) {
          moves.push({ key, position: index });
          previous.pos = index;
        }
        this.warnUnknownFields(spec, row);
      });
      const deletes = [...known.keys()].filter((key) => !seen.has(key));
      deletes.forEach((key) => known.delete(key));
      if (inserts.length || moves.length || deletes.length) {
        parts.push({ spec, inserts, moves, deletes });
      }
    }
    return { parts };
  }

  private warnUnknownFields(spec: TableSpec, row: Row): void {
    for (const key of Object.keys(row)) {
      if (key === spec.key) continue;
      if (spec.fields.some((field) => field.key === key)) continue;
      const label = `${spec.table}.${key}`;
      if (this.warned.has(label)) continue;
      this.warned.add(label);
      console.warn(`[store] Champ non persisté dans la table ${spec.table} : ${key}`);
    }
  }

  /** Runs a multi-statement query on one connection and returns each result. */
  private async queryAll(text: string): Promise<{ rows: Record<string, unknown>[] }[]> {
    const client = await this.pool.connect();
    // A lost connection must surface as a rejected query, never as an uncaught event.
    client.on('error', () => undefined);
    try {
      const result = (await client.query(text)) as unknown as
        | { rows: Record<string, unknown>[] }[]
        | { rows: Record<string, unknown>[] };
      client.release();
      return Array.isArray(result) ? result : [result];
    } catch (err) {
      client.release(true);
      throw err;
    }
  }

  /** Folds every part of a plan into one statement made of data-modifying CTEs. */
  private compose(plan: Plan): { text: string; values: (string | null)[][] } {
    const statements: string[] = [];
    const values: (string | null)[][] = [];
    const add = (sql: string, params: (string | null)[][]) => {
      statements.push(`${shiftPlaceholders(sql, values.length)} RETURNING 1`);
      values.push(...params);
    };
    for (const part of plan.parts) {
      const { spec } = part;
      if (part.inserts.length > 0) add(spec.sql.upsert, transpose(part.inserts));
      if (part.moves.length > 0 && spec.sql.move) {
        add(spec.sql.move, [
          part.moves.map((move) => move.key),
          part.moves.map((move) => String(move.position)),
        ]);
      }
      if (part.deletes.length > 0) add(spec.sql.remove, [part.deletes]);
    }
    return {
      values,
      text:
        statements.length === 1
          ? statements[0]
          : `WITH ${statements.map((sql, index) => `s${index} AS (${sql})`).join(', ')}\nSELECT 1`,
    };
  }

  /** Runs one plan as a single atomic statement: one round trip whatever it touches. */
  private async run(plan: Plan): Promise<void> {
    const { text, values } = this.compose(plan);
    const client = await this.pool.connect();
    client.on('error', () => undefined);
    try {
      await client.query(text, values);
      client.release();
    } catch (err) {
      client.release(true);
      if (process.env.STORE_DEBUG_SQL) {
        console.error(`[store] Requête en échec (${values.length} paramètres) :\n${text}`);
      }
      throw err;
    }
  }
}
