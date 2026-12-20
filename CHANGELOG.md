# Changelog

All notable changes to `@audiodn/agent-kit` are documented here. This project
adheres to [Semantic Versioning](https://semver.org/).

## 0.5.2

- Skill resynced from `@audiodn/ai-plugin` 1.5.0: adding and changing outputs
  on one track (`adn_change_track_output`, `replace`, `wait`, exact preview
  windows) and the Track File webhook events for them.

## 0.5.1

- Skill resynced from `@audiodn/ai-plugin` 1.4.0: gated previews,
  transcription, and output preset workflows; platform-neutral wording.

## 0.5.0

- Skill resynced from `@audiodn/ai-plugin` 1.3.0: MCP setup/intents/reporting/
  billing (`mcp.md`), gated preview/full playback, transcription;
  `processing-and-variants.md` renamed `processing-and-outputs.md`;
  `output_indexes`, `outputs="hq,lq"`, `apply_to_existing`; reprocess and
  category backfill; OpenAPI 1.6.3 endpoint list.
- Managed guidance points at those references, scopes Client-Side keys with
  `output_indexes`, and names the usage tools.
- `npm run sync` no longer writes `assets/skill/scripts/known-endpoints.json`
  (it was overwritten by `sync:skill`); it writes only `assets/snapshots/` and
  reports drift. ai-plugin is the single Skill source.

## 0.4.0

- Installed guidance matches hosted MCP: OAuth account login is the primary
  path, and a pasted API Access key is rejected there. `ADN_API_KEY` is only
  for local stdio.
- Skill resynced from `@audiodn/ai-plugin` (store-audio handoff, webhook API,
  account host `account.audiodelivery.net`, OpenAPI 1.5.0 endpoint list).
- Bundled OpenAPI snapshot refreshed to 1.5.0.
- Validator no longer warns on the retired docs host.
- `validate.mjs` follows symlinked temp paths, so a direct run still exits
  non-zero when it finds errors.

## 0.3.1

- Prefer player attribute `outputs` (`output-indexes` / `variants` remain
  compatible aliases).

## 0.3.0

- Teach canonical output-preset paths and terminology in skill references
  (`processing-and-variants.md`, playback, upload, webhooks, product overview,
  web components `output-indexes`).
- `known-endpoints.json` includes both canonical
  (`/v1/output_preset`, `/v1/track/{track_id}/output`) and legacy
  (`/v1/variant`, `/v1/track/{track_id}/variant`) paths.

## 0.1.1

- Point signed-delivery docs link at
  `/docs/integration/playback?option=signed-delivery` (retired path redirect).
- Clarify upload/play guidance: per-track upload URL creation after the upload
  session; keep `track.base_url` for signed delivery.
- Note the AudioDN MCP server (hosted or `npx @audiodn/mcp`) in instructions and
  the portable Skill as an alternative to raw HTTP.
- `validate`: skip `.agents` tooling directory to avoid self-scan false positives.
- Scope npm provenance to CI publishes; normalize repository URL.

## 0.1.0

- Initial release.
- `init` command: merge-safe installation of AudioDN coding-agent guidance in
  five formats (AGENTS.md, CLAUDE.md, `.github/copilot-instructions.md`,
  `.cursor/rules/audiodn.mdc`, `.agents/skills/audiodn/`).
- Interactive and non-interactive modes, `--dry-run`, `--force`, `--formats`.
- `validate` command: detects eight common AudioDN integration mistakes.
- `uninstall` and `list` commands.
- Portable AudioDN Skill payload with references, framework templates, and a
  standalone validation script.
- Bundled, versioned canonical documentation snapshots (OpenAPI + llms-full).
