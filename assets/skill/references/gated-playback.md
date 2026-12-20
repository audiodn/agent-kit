# Gated playback: preview for everyone, full version after purchase

For "preview on the public page, full track once people log in / buy" (paid
episodes, beat stores, courses, members-only audio).

AudioDN does **not** know who bought what — your app checks that. AudioDN
enforces which outputs each key or session can play, so the public page cannot
reach the full file even if someone copies its key.

**MCP:** `adn_setup_gated_playback` (`track_id` or `collection_id`) checks the
presets, mints a preview-only player key, and returns the public HTML, server
code (node, python, or php), and paid-page HTML. If the preview preset is
missing it returns the `adn_create_output_preset` call to make first.
Guide: `adn_get_guide` topic `gated-playback`.

## REST equivalent

1. **Preview preset** (once): `POST /v1/output_preset`
   `{ "output_type_id": "preview", "index": "preview", "preview_seconds": 30,
   "apply_to_existing": true }`. `apply_to_existing` also processes tracks
   already uploaded (confirm on large libraries; `collection_id` limits it).
2. **Public page:** a Client-Side Player key limited to the preview —
   `POST /v1/api_key` `{ "title": "Store preview", "api_key_type_id": "player",
   "collection_id": "…", "output_indexes": ["preview"] }` — then
   `<audiodn-player api-key="…" scope="collection" id="…" outputs="preview">`.
3. **Paid page:** after your own login/purchase check, the server (API Access
   key, never in the browser) calls `POST /v1/play_session/track`
   `{ "track_id": "…", "output_indexes": ["hq"], "expires_in": 3600 }` and renders
   `<audiodn-player scope="track" id="…" play-session-id="…">`. Mint a new
   session per page view. Collections: `/v1/play_session/collection`. Add
   `"is_downloadable": true` if buyers may download.

## Rules

- Never ship an API Access key, or a player key **without** `output_indexes`, to
  a public page — it can play every output.
- Members-only (no purchase): same server step; the check is "is signed in".
- Mobile: the app asks your server for the session id after purchase.
- Measure preview vs full listening with `adn_get_delivery`
  (`GET /v1/usage/delivery`, grouped by output).
