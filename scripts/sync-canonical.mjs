#!/usr/bin/env node
// Refresh the bundled canonical documentation snapshots from the PUBLIC AudioDN
// site. One-way: agent-kit reads the public website; it never depends on the
// AudioDN monorepo. Run manually (`npm run sync`) or in the scheduled workflow.
//
// Writes ONLY assets/snapshots/:
//   assets/snapshots/openapi.json
//   assets/snapshots/llms-full.txt
//   assets/snapshots/sources.json      (urls, fetchedAt, sha256, openapiVersion)
//
// It never writes assets/skill/. That tree (including
// scripts/known-endpoints.json) is owned by ai-plugin and replaced wholesale by
// `npm run sync:skill` (scripts/sync-from-plugin.mjs). Writing it here would be
// clobbered on the next sync:skill. Instead this script reports drift between
// the fresh OpenAPI paths and the synced known-endpoints.json; fix drift in
// ai-plugin, then run sync:skill.
import { createHash } from 'node:crypto';
import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SNAP = join(ROOT, 'assets', 'snapshots');
const KNOWN = join(ROOT, 'assets', 'skill', 'scripts', 'known-endpoints.json');

const SITE = process.env.AUDIODN_SITE || 'https://audiodelivery.net';
const TARGETS = [
  { name: 'openapi.json', url: `${SITE}/openapi.json` },
  { name: 'llms-full.txt', url: `${SITE}/llms-full.txt` },
];

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

async function fetchText(url) {
  const res = await fetch(url, { headers: { accept: '*/*' } });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.text();
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const sources = [];
  let openapiVersion = 'unknown';
  let openapiPaths = [];

  for (const t of TARGETS) {
    process.stdout.write(`Fetching ${t.url} ... `);
    const body = await fetchText(t.url);
    writeFileSync(join(SNAP, t.name), body);
    sources.push({ name: t.name, url: t.url, fetchedAt: today, sha256: sha256(body) });
    console.log(`ok (${body.length} bytes)`);

    if (t.name === 'openapi.json') {
      const spec = JSON.parse(body);
      openapiVersion = spec.info?.version || 'unknown';
      openapiPaths = Object.keys(spec.paths || {}).sort();
    }
  }

  const manifest = {
    openapiVersion,
    generatedBy: 'scripts/sync-canonical.mjs',
    sources,
  };
  writeFileSync(join(SNAP, 'sources.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log('Wrote sources.json.');

  // Read-only drift report against the skill synced from ai-plugin.
  if (existsSync(KNOWN)) {
    const known = JSON.parse(readFileSync(KNOWN, 'utf8'));
    const knownPaths = new Set(known.paths || []);
    const missing = openapiPaths.filter((p) => !knownPaths.has(p));
    const extra = [...knownPaths].filter((p) => !openapiPaths.includes(p));
    if (missing.length || extra.length || known.openapiVersion !== openapiVersion) {
      console.warn(
        `WARN skill known-endpoints.json (OpenAPI ${known.openapiVersion}) differs from the snapshot (${openapiVersion}).`,
      );
      if (missing.length) console.warn(`  missing: ${missing.join(', ')}`);
      if (extra.length) console.warn(`  extra:   ${extra.join(', ')}`);
      console.warn('  Update ai-plugin/src/skills/audiodn/scripts/known-endpoints.json, then npm run sync:skill.');
    } else {
      console.log(`Skill known-endpoints.json matches OpenAPI ${openapiVersion}.`);
    }
  }
  console.log('Sync complete.');
}

main().catch((err) => {
  console.error(`sync-canonical failed: ${err.message}`);
  process.exit(1);
});
