# Processing and outputs

After bytes upload, AudioDN processes the track (probe, waveform/levels, output
generation, optional fallback processing, cover extraction). A track is not
immediately playable.

## Readiness

- **Poll** (server, Bearer): `GET /v1/track/{track_id}/processing` (uncached
  per-output state; MCP `adn_get_processing` / `adn_wait_for_processing`) or
  `GET /v1/track/{track_id}` until `track.track_status_id === 'ready'`.
- Live field is always `track.track_status_id`. Transitional:
  `initialized`, `processing`, `fallback`, `fallback_processing`. Terminal:
  `ready`, `incomplete` (some outputs failed but at least one may play),
  `error`, `init_error`. Do not poll a legacy `status` field or enums such as
  `initializing` / `failed`.
- **Webhook** (preferred in production): Track Processing webhook fires on
  terminal outcomes / when the file set completes (`files_completed_at`), not on
  every transitional status. Set in the dashboard or via the API; header `X-ADN-Event: track.status_changed`.
  See `references/webhooks.md` for all three webhooks (processing, track files, collection sync).

Do not assume a just-uploaded track is ready. The uploader component’s
`file-uploaded` event means bytes were stored — not that processing finished.

## Output presets (format standardization)

- An **output preset** is a reusable recipe: `output_type_id` (`transcode`,
  `preview`, `transcribe`, plus automatic analysis types) and a delivery `index`
  such as `hq`, `lq`, `preview`, `transcript`. An **output** is the generated
  file (or data such as a transcript). Files live under the track's delivery
  prefix — `track.base_url` from the create response — plus `_{index}` and an
  extension (e.g. `{base_url}_preview.mp3`). Legacy name: variant
  (`variant_type_id`, `/v1/variant`); use the output names in new code.
- **List first:** `GET /v1/output_preset` (MCP `adn_list_output_presets`). Never
  invent indexes.
- **Org preset** (applies to new uploads): `POST /v1/output_preset`
  (`adn_create_output_preset`) — `transcode` (`codec` `aac`/`mp3`/`ogg`/`opus`,
  `bitrate`, `is_stereo`) or `preview` (`preview_seconds`,
  `preview_start_percent`, `preview_type` `seconds`/`percent`).
  `apply_to_existing: true` also processes the existing library (optionally only
  `collection_id`) — confirm with the user on large libraries. Limited update /
  soft-delete: `PUT|DELETE /v1/output_preset/{output_preset_id}`.
- **Recommended pack:** `POST /v1/output_preset/apply_category`
  (`adn_apply_output_preset_category`), `category_id` one of `podcasting`,
  `music`, `ecommerce`, `audiobooks`, `voice_messages`, `video`, `general`.
  Existing indexes are skipped. Podcasting and audiobooks include a transcript.
  `apply_to_existing: true` (+ optional `collection_id`) processes the existing
  library with the new presets, one job per track; the transcript preset is
  never backfilled (it would spend AI Credits on every track).
- **Add to one track after upload:** `POST /v1/track/{track_id}/output`
  (`adn_create_track_output`) with `transcode`, `preview`, or `transcribe`
  (`language`, `diarize`; see `references/transcription.md`). `index` defaults
  to `preview` / `transcript`.
- **Change one track's output:** same endpoint with an index the track already
  has and `"replace": true` (MCP `adn_change_track_output` for plain-language
  asks like "make the preview 65 seconds" or "preview from 1:10 to 2:15").
  Only the fields sent change; codec, bitrate, and start are kept. Changing an
  org preset's output creates an override for that track only. Exact preview
  window (one track): `preview_start_seconds` + `preview_end_seconds` (or +
  `preview_seconds`) — e.g. the section an artist picked in an editor. Undo:
  `DELETE /v1/track/{track_id}/output/{index}` (`adn_remove_track_output`)
  goes back to the preset's version. Without `replace`, an existing index is
  a 409.
- **Get the result in the same call:** `"wait": true` (60 s) or seconds up to
  120; `output.state` is `ready`, `failed` (`previous_kept` when the old file
  still serves), or `pending` (`timed_out`). Otherwise poll
  `GET /v1/track/{track_id}/processing` or use the Track File webhook.
- **Retry / regenerate unchanged:** `POST /v1/track/{track_id}/reprocess`
  (`adn_reprocess_track`). No body reruns outputs that failed or were never
  produced; `output_indexes` reruns exactly those. Transcription reruns only
  when named. Takes `wait` too.
- **What happens to the track:** added, changed, and reprocessed outputs on a
  `ready` track run as separate output jobs. The track stays `ready` and
  playable, the old file keeps serving until the new one succeeds (same
  delivery path; the CDN copy is refreshed), a failure keeps the old file, and
  the result arrives on the Track File webhook — the Track Processing webhook
  does not fire. Integrations that wait for "track ready" again after such a
  change will wait forever: wait on the output instead.

## Terminology — “normalization”

AudioDN does **not** perform LUFS loudness normalization, true-peak limiting,
dynamic-range processing, or gain normalization unless explicitly documented
elsewhere (it is not part of the current product API). Prefer:

- Format standardization
- Playback standardization
- Transcoding to a consistent output preset

Say “supported input formats,” not “every audio format.”

Waveform **levels** may be scaled 0–1 for visualization (`is_normalize` in
analysis/waveform contexts) — that is display data, not loudness mastering.

Canonical: https://audiodelivery.net/docs/output-presets (settings reference with
types and defaults: `#settings`), https://audiodelivery.net/docs/api/track-outputs
(one track, on demand), and
`/docs/webhooks/track-processing`.
