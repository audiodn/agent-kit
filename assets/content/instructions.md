# AudioDN integration guide for coding agents

This project uses (or integrates with) **AudioDN** (Audio Delivery Network).
AudioDN handles audio **upload, processing, format standardization via
output presets, previews, waveforms, secure delivery, and playback**. It does **not**
perform LUFS loudness normalization or gain mastering. Follow this guidance
whenever you write or review code that touches AudioDN.

The durable Skill payload under `.agents/skills/audiodn/` (synced from the
AudioDN ai-plugin) is the detailed source of truth. Prefer it over inventing
API shapes.

## Golden rules

1. **Never put API Access credentials in browser or mobile code.** API Access
   keys (Bearer tokens) belong only on a server you control or in the host
   plugin/MCP config. Scoped Client-Side Player/Uploader keys may be used
   in-client for their documented scopes (web components **or** custom clients
   calling session routes).
2. **Never invent endpoints, fields, or parameters.** Verify every operation
   against the canonical OpenAPI document:
   `https://audiodelivery.net/openapi.json`. Poll live
   `track.track_status_id` — not obsolete `status` aliases such as
   `initializing` / `failed`.
3. **Creating an upload session is not the whole upload flow.** Create one
   session, then each track needs a **separate** request that returns that
   track's own `track_upload.upload_url`.
4. **Playback must account for processing readiness.** A freshly uploaded track
   is not immediately playable.
5. **Preserve existing API compatibility.** Do not change request/response
   shapes, rename endpoints, or drop backward-compatible behavior.
6. **Use the correct hosts.** API base is `https://api.audiodelivery.net/v1/`.
   The marketing/docs host `audiodelivery.net` must never be used as the
   API origin for `/v1/` requests.

{{PARTIALS}}

## MCP server (optional)

If your assistant speaks the Model Context Protocol, you can call AudioDN through
its MCP server instead of writing raw HTTP. It exposes the same API operations as
tools plus offline, grounded documentation/knowledge tools. Two ways to connect:

- Hosted (remote): `https://mcp.audiodelivery.net/mcp`. This is the primary
  path. Knowledge tools and the embed builders work without an account. Live
  API tools return 401 so the client starts OAuth at account.audiodelivery.net
  (`adn_sign_in` starts it on purpose; sign-up and an optional trial happen
  there). Pasted API Access keys are rejected. Deletes are available after
  sign-in and support `dry_run=true` — confirm with the user before a real
  delete.
- Local (stdio): `npx -y @audiodn/mcp` with `ADN_API_KEY` set to a server-side
  key. This is the secondary path. Knowledge tools work without the key.

After sign-in the MCP covers presets, client keys and embeds, gated preview /
full playback, transcription, webhooks, usage reports (`adn_get_plays` = play
sessions, `adn_get_delivery` = file requests by output, `adn_get_usage` =
storage/processing/cost), and billing links. Users may ask in any language.
See `references/mcp.md` in the Skill.

This does not replace the rules above — API Access keys still stay server-side,
and the same canonical OpenAPI remains the source of truth.

## Canonical references

- OpenAPI 3.1 spec: https://audiodelivery.net/openapi.json
- LLM-readable overview: https://audiodelivery.net/llms-full.txt
- Docs: https://audiodelivery.net/docs
- AI-agent guide: https://audiodelivery.net/for-ai-agents
- MCP server: https://www.npmjs.com/package/@audiodn/mcp
- Cursor / Claude / Codex plugin: https://www.npmjs.com/package/@audiodn/ai-plugin

## Validate your work

If this repo has the AudioDN Skill installed, run its validator before finishing:

```bash
node .agents/skills/audiodn/scripts/validate-audiodn-project.mjs .
# or the compatibility shim:
node .agents/skills/audiodn/scripts/validate.mjs .
```

Or, with the kit:

```bash
npx @audiodn/agent-kit validate .
```
