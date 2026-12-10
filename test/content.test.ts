import { readFileSync } from 'node:fs';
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

  it('synced skill matches hosted OAuth and OpenAPI 1.5.0', () => {
    const trouble = readFileSync(
      join(PACKAGE_ROOT, 'assets/skill/references/troubleshooting.md'),
      'utf8',
    );
    expect(trouble).not.toMatch(/ADN_MCP_ALLOW_DELETE/);
    expect(trouble).toMatch(/Pasted API Access keys are rejected/);
    const known = JSON.parse(
      readFileSync(join(PACKAGE_ROOT, 'assets/skill/scripts/known-endpoints.json'), 'utf8'),
    );
    expect(known.openapiVersion).toBe('1.5.0');
    expect(known.paths).toContain('/v1/organization/{organization_id}/webhooks');
    expect(known.paths).toContain('/v1/track/{track_id}/processing');
  });

  it.each([
    ['server-key boundary', /never put api access credentials/i],
    ['no invented endpoints', /never invent endpoints/i],
    ['verify against OpenAPI', /audiodeliverynetwork\.com\/openapi\.json/],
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
