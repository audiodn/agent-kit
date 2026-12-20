import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildGuidanceBody } from '../src/core/render.js';
import { PACKAGE_ROOT } from '../src/paths.js';

describe('canonical guidance content', () => {
  const body = buildGuidanceBody();

  it('expands the partials placeholder', () => {
    expect(body).not.toContain('{{PARTIALS}}');
  });

  it('does not tell agents to paste a key into hosted MCP', () => {
    expect(body).not.toMatch(/X-ADN-API-Key/);
    expect(body).not.toMatch(/Delete tools are\s+never exposed/);
    expect(body).not.toMatch(/legacy API Access Bearer still works/);
  });

  it('synced skill matches hosted OAuth and OpenAPI 1.6.1', () => {
    const trouble = readFileSync(
      join(PACKAGE_ROOT, 'assets/skill/references/troubleshooting.md'),
      'utf8',
    );
    expect(trouble).not.toMatch(/ADN_MCP_ALLOW_DELETE/);
    expect(trouble).toMatch(/Pasted API Access keys are rejected/);
    const known = JSON.parse(
      readFileSync(join(PACKAGE_ROOT, 'assets/skill/scripts/known-endpoints.json'), 'utf8'),
    );
    expect(known.openapiVersion).toBe('1.6.1');
    expect(known.paths).toContain('/v1/organization/{organization_id}/webhooks');
    expect(known.paths).toContain('/v1/track/{track_id}/processing');
  });

  it('teaches output_indexes / outputs, not variants, as the instruction', () => {
    expect(body).toMatch(/output_indexes/);
    expect(body).toMatch(/outputs="hq,lq"/);
    expect(body).toMatch(/apply_to_existing/);
    expect(body).toMatch(/adn_setup_gated_playback/);
    expect(body).not.toMatch(/processing-and-variants/);
    expect(body).not.toMatch(/legacy body field: `variants`/);
  });

  it('every Skill reference the guidance points at is shipped', () => {
    const refs = [...body.matchAll(/`references\/([\w-]+\.md)`/g)].map((m) => m[1]);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(existsSync(join(PACKAGE_ROOT, 'assets/skill/references', ref)), ref).toBe(true);
    }
  });

  it('skill known-endpoints matches the bundled OpenAPI snapshot', () => {
    const known = JSON.parse(
      readFileSync(join(PACKAGE_ROOT, 'assets/skill/scripts/known-endpoints.json'), 'utf8'),
    );
    const spec = JSON.parse(readFileSync(join(PACKAGE_ROOT, 'assets/snapshots/openapi.json'), 'utf8'));
    const sources = JSON.parse(readFileSync(join(PACKAGE_ROOT, 'assets/snapshots/sources.json'), 'utf8'));
    expect(known.openapiVersion).toBe(spec.info.version);
    expect(sources.openapiVersion).toBe(spec.info.version);
    expect([...known.paths].sort()).toEqual(Object.keys(spec.paths).sort());
  });

  it('sync-canonical never writes into the plugin-owned skill tree', () => {
    const script = readFileSync(join(PACKAGE_ROOT, 'scripts/sync-canonical.mjs'), 'utf8');
    for (const m of script.matchAll(/writeFileSync\(([^,]+),/g)) {
      expect(m[1]).not.toMatch(/KNOWN|skill/);
    }
  });

  it('synced skill covers MCP 0.10 flows', () => {
    const skillDir = join(PACKAGE_ROOT, 'assets/skill');
    for (const ref of ['mcp.md', 'gated-playback.md', 'transcription.md', 'processing-and-outputs.md']) {
      expect(existsSync(join(skillDir, 'references', ref)), ref).toBe(true);
    }
    expect(existsSync(join(skillDir, 'references/processing-and-variants.md'))).toBe(false);
    const mcp = readFileSync(join(skillDir, 'references/mcp.md'), 'utf8');
    expect(mcp).toMatch(/adn_get_plays/);
    expect(mcp).toMatch(/adn_get_delivery/);
    expect(mcp).toMatch(/success_url/);
    expect(mcp).toMatch(/any language/);
  });

  it.each([
    ['server-key boundary', /never put api access credentials/i],
    ['no invented endpoints', /never invent endpoints/i],
    ['verify against OpenAPI', /audiodelivery\.net\/openapi\.json/],
    ['per-track upload requirement', /track_upload\.upload_url/],
    ['creating a session is not the whole flow', /creating an upload session is not the whole/i],
    ['readiness before playback', /track_status_id === 'ready'|processing readiness/i],
    ['compatibility', /preserve existing api compatibility/i],
    ['correct API host', /api\.audiodelivery\.net\/v1/],
    ['hosted OAuth', /OAuth account login|starts OAuth/],
    ['pasted keys rejected', /Pasted API Access keys are rejected/],
  ])('includes required guidance: %s', (_label, re) => {
    expect(body).toMatch(re);
  });
});
