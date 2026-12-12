import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedDatabase, type DatabaseSchema } from './seed.ts';
import { TABLE_SPECS, fromCell, toCell } from './store-postgres.ts';

/** Key order and undefined values must not influence comparisons. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .filter((key) => (value as Record<string, unknown>)[key] !== undefined)
        .sort()
        .map((key) => [key, canonical((value as Record<string, unknown>)[key])]),
    );
  }
  return value;
}

/** Shapes only produced at runtime (optional fields absent from the seed). */
function runtimeSamples(): Record<string, Record<string, unknown>[]> {
  const now = '2026-12-12T10:00:00.000Z';
  return {
    users: [
      {
        id: 'usr-sample',
        email: 'redacteur@einsofdigit.gn',
        name: 'Rédacteur',
        role: 'redactor',
        twoFactorEnabled: true,
        passwordHash: 'a'.repeat(128),
        passwordSalt: 'b'.repeat(32),
        createdAt: now,
      },
      {
        id: 'usr-sample-2',
        email: 'admin@einsofdigit.gn',
        name: 'Administrateur',
        role: 'admin',
        twoFactorEnabled: false,
        passwordHash: 'c'.repeat(128),
        passwordSalt: 'd'.repeat(32),
        createdAt: now,
        lastLoginAt: now,
      },
    ],
    push_subscribers: [
      {
        id: 'sub-sample',
        endpoint: 'https://fcm.googleapis.com/wpush/v2/sample',
        p256dh: 'BPa1',
        auth: 'n3 auth',
        deviceLabel: 'Android Mobile',
        subscribedAt: now,
      },
    ],
  };
}

test('every table round-trips its rows through the PostgreSQL cell format', () => {
  const db = createSeedDatabase();
  for (const spec of TABLE_SPECS) {
    const rows = spec.pick(db);
    const samples = runtimeSamples()[spec.table] ?? [];
    assert.ok(rows.length + samples.length > 0, `${spec.table} doit avoir des lignes à vérifier`);

    for (const row of [...rows, ...samples]) {
      const cells = spec.fields.map((field) => toCell(field.kind, row[field.key]));
      const back: Record<string, unknown> = {};
      spec.fields.forEach((field, index) => {
        const raw =
          field.kind === 'json' && cells[index] !== null
            ? JSON.parse(cells[index] as string)
            : cells[index];
        const value = fromCell(field.kind, raw);
        if (value !== undefined) back[field.key] = value;
      });
      if (spec.keyStored) back[spec.key] = row[spec.key];
      const expected: Record<string, unknown> = { ...row };
      if (!spec.keyStored) delete expected[spec.key];
      assert.deepEqual(
        canonical(back),
        canonical(expected),
        `${spec.table} / ${String(row[spec.key])} doit revenir identique`,
      );
    }
  }
});

test('no property of the model is left out of a table definition', () => {
  const db = createSeedDatabase();
  for (const spec of TABLE_SPECS) {
    for (const row of [...spec.pick(db), ...(runtimeSamples()[spec.table] ?? [])]) {
      for (const key of Object.keys(row)) {
        if (key === spec.key) continue;
        assert.ok(
          spec.fields.some((field) => field.key === key),
          `${spec.table}.${key} n'est couvert par aucune colonne`,
        );
      }
    }
  }
});

test('each table maps to distinct columns with a primary key', () => {
  const seen = new Set<string>();
  for (const spec of TABLE_SPECS) {
    assert.ok(!seen.has(spec.table), `table en double : ${spec.table}`);
    seen.add(spec.table);
    const columns = spec.fields.map((field) => field.col ?? field.key.toLowerCase());
    assert.equal(new Set(columns).size, columns.length, `${spec.table} : colonnes en double`);
    assert.match(spec.sql.create, new RegExp(`"${spec.key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`)}" (text|integer) PRIMARY KEY`));
    assert.match(spec.sql.upsert, /ON CONFLICT \("[a-z_]+"\) DO UPDATE SET/);
  }
});

test('cell conversion coerces values instead of throwing', () => {
  assert.equal(toCell('text', undefined), null);
  assert.equal(toCell('text', ''), '');
  assert.equal(toCell('text', 2026), '2026');
  assert.equal(toCell('int', 3.9), '3');
  assert.equal(toCell('int', 'x'), null);
  assert.equal(toCell('numeric', 1500000.5), '1500000.5');
  assert.equal(toCell('bool', 0), 'false');
  assert.equal(toCell('bool', 'oui'), 'true');
  assert.equal(toCell('time', '2026-12-06T09:00:00.000Z'), '2026-12-06T09:00:00.000Z');
  assert.equal(toCell('time', 'pas-une-date'), null);
  assert.equal(toCell('json', { b: 1, a: [1, 2] }), '{"b":1,"a":[1,2]}');
  assert.equal(toCell('json', []), '[]');
  assert.equal(fromCell('int', '42'), 42);
  assert.equal(fromCell('numeric', '1500000'), 1500000);
  assert.equal(fromCell('text', null), undefined);
  assert.equal(fromCell('text', 'x'), 'x');
  assert.equal(fromCell('bool', 'true'), true);
  assert.equal(fromCell('bool', false), false);
});
