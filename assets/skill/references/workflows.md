# Workflows

Guided flows for common AudioDN tasks. On Cursor and Claude these are also slash
commands; on OpenAI/Codex, follow them here. Every workflow is inspect-first:
detect the framework, reuse existing auth/server routes, and resolve the upload
decision and the playback decision independently
(`references/choosing-an-integration.md`) before editing.

## Store agent audio

When the user wants to keep audio the agent generated or found (not necessarily
build an upload UI):

1. On the hosted endpoint `https://mcp.audiodelivery.net/mcp`, call
   `adn_sign_in` or a live tool so the client opens account.audiodelivery.net
   and completes OAuth. Do not paste an API Access key — the hosted endpoint
   rejects it. Local stdio (`npx -y @audiodn/mcp`) is the path that uses
   `ADN_API_KEY`. Do not write the key into the repo.
2. `collection_id` is optional. Omitted, create and list use the default
   Library. Persist `collection_id` when you choose or create one.
3. For each file: create an upload session, then a **per-track** create. The
   create returns `action_required` / `PUT_AUDIO_BYTES` until you PUT the bytes
   to `track_upload.upload_url`. Pass `idempotency_key` when retrying a create
   after a lost response. Persist `track_id`. Do not store the upload URL.
4. Wait with `adn_wait_for_processing` (or `adn_get_processing`) until
   `track_status_id` is `ready` or a usable `incomplete`. A ready track may
   still have optional outputs pending.
5. Use it: mint a play session for preview/playback URLs, embed
   `<audiodn-player>`, or later sign delivery. Do not persist signed URLs.

Creating an upload session does not itself return the final upload URL for each
track. Each track requires its own track-creation request.

## Add upload

1. Pick the upload terminal: who creates/authorizes the session (Client-Side
   Upload key in-client, or API Access key server-side) and whether files move
   through a web component (Uploader / (voice) Recorder) or a custom interface.
2. Create the collection if needed (`POST /v1/collection`) and store `collection_id`.
3. Create an upload session, then a **separate per-track** request
   (`POST /v1/upload/{upload_session_id}/track`) for each file; PUT bytes to the
   returned short-lived `track_upload.upload_url`. (Single-file uploads may nest a
   `track` on session create to get the first upload URL in one request.)
4. Persist the returned `track_id`. For client-side uploads, relay success and the
   durable IDs (and stored `track.base_url`) to your server. Gate playback on
   readiness (poll or webhook). Full detail: `references/upload-flow.md`.

## Add playback

1. Ensure the track is `ready` (or usable `incomplete`).
2. Pick the playback terminal: create a play session (API Access key server-side,
   **or** a scoped Client-Side Player key in-client), **or** sign a delivery URL
   with a URL Signing key (no play session), **or** embed `<audiodn-player>`.
   Consumers include the Player component, a custom player, downloads, or a
   programmatic/non-visual consumer.
3. Never put an API Access key in client code; never set both `api-key` and a
   session ID on a component. Detail: `references/playback-and-delivery.md`,
   `references/web-components.md`.

## Build an audio site

1. Decide fit, then the upload and playback terminals independently (`references/choosing-an-integration.md`).
2. Add the upload flow, a processing-readiness gate, and playback (session or
   components). Link to canonical docs instead of pasting large sections.
3. Describe format standardization via output presets — not loudness/LUFS.

## Audit an integration

1. Scan for API Access keys in client/mobile/`public` code.
2. Confirm upload uses session + per-track create + short-lived `upload_url`.
3. Confirm playback waits for readiness and keeps one terminal per surface (no
   mixed credentials, no signed URLs fed to the ADN Player).
4. Confirm the API host is `api.audiodelivery.net` for `/v1/`; no invented
   endpoints; secrets not logged.
5. Run the validator: `node skills/audiodn/scripts/validate-audiodn-project.mjs .`

## Add gated previews

Preview for everyone, full track after login or purchase. Inspect where the
public and paid pages render and reuse the app's purchase/membership check.
`adn_setup_gated_playback` (`track_id` or `collection_id`, `server_language`)
returns the public HTML (preview-only Player key), the server route that mints a
full-output play session after the check, and the paid-page HTML. Detail:
`references/gated-playback.md`.

## Transcribe audio

Check AI Credits (`adn_get_ai_credits`) and tell the user before transcribing
many tracks. `adn_transcribe_track` → `adn_wait_for_processing` (`target:
"track_output"`, `output_index: "transcript"`) → `adn_get_transcript`. Captions:
include the transcript index in a play session's `output_indexes` for a signed
`.vtt`. Detail: `references/transcription.md`.

## Set up output presets

`adn_list_output_presets` first. Then the smallest change: a recommended pack
(`adn_apply_output_preset_category`), one org preset
(`adn_create_output_preset`), or one track (`adn_create_track_output`). Confirm
before `apply_to_existing` on a large library. Change one track's output ("make
this preview 65 seconds", "start it at 1:10") with `adn_change_track_output`;
undo with `adn_remove_track_output`. Regenerate unchanged with
`adn_reprocess_track`. Detail: `references/processing-and-outputs.md`.

For reading catalog/metadata (fetch track/collection info), see
`references/reading-catalog.md`; for event-driven sync, `references/webhooks.md`.
