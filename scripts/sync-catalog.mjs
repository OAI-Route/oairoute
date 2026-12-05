#!/usr/bin/env node
/**
 * Refresh catalog.json from the public OAIRoute pricing endpoint.
 *
 * Usage:
 *   node scripts/sync-catalog.mjs
 *
 * The endpoint is public and returns the current model list without a key.
 * We keep only the model IDs: prices and group availability change far more
 * often than IDs, and a stale price is worse than no price.
 */

import { writeFile } from 'node:fs/promises';

const SOURCE = 'https://api.oairoute.com/api/pricing';
const OUT = new URL('../catalog.json', import.meta.url);

const res = await fetch(SOURCE, {
  headers: { accept: 'application/json' },
  signal: AbortSignal.timeout(30_000),
});

if (!res.ok) {
  throw new Error(`catalog fetch failed: HTTP ${res.status}`);
}

const payload = await res.json();
const rows = Array.isArray(payload.data) ? payload.data : [];
const models = [...new Set(rows.map((row) => row && row.model_name).filter(Boolean))].sort();

if (models.length < 10) {
  throw new Error(
    `refusing to write ${models.length} models — the upstream response shape may have changed`,
  );
}

const out = {
  updated: new Date().toISOString(),
  source: SOURCE,
  count: models.length,
  models,
};

await writeFile(OUT, JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`wrote ${models.length} model IDs to catalog.json`);
