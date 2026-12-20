# Webhooks

Webhooks are the production way to learn when a stored `track_id` becomes
playable and to keep local `collection` / `track` records in sync — without
polling. Three independent webhooks exist; enable whichever you need.

## Shared delivery model

- Set in the dashboard (**Settings -> Webhook**) or with the API
  (`GET|PUT /v1/organization/{organization_id}/webhooks`,
  `POST .../webhooks/test`). MCP tools: `adn_get_webhooks`, `adn_set_webhooks`,
  `adn_test_webhook`. An empty string clears a URL.
- HTTP `POST`, `Content-Type: application/json`, with an `X-ADN-Event` header.
- Delivery is at-least-once, fire-and-forget, and unordered.
- Requests are currently **unsigned** — treat the URL as a secret and, if needed,
  verify IDs against the API.
- Respond with `2xx` quickly, then process asynchronously. Make handlers
  **idempotent**; key on IDs, not arrival order.

## Track Processing (`X-ADN-Event: track.status_changed`)

React to a track's overall outcome. Fires only on:

- terminal statuses: `ready`, `incomplete`, `error`, `init_error`; and
- files-complete: `track.files_completed_at` is stamped once every output has
  been attempted.

Transitional states (`initialized`, `processing`, `fallback`,
`fallback_processing`) are **not** relayed. A track may deliver twice: an early
`ready` (required outputs done, `files_completed_at` null) then a later
files-complete event. Prefer this over polling `GET /v1/track/{track_id}`.
Key on `track_id` + `status`.

## Track Files (`track_file.created` / `track_file.updated` / `track_file.failed`)

One event per track file (an output from an output preset) — easier than scanning
a whole `files[]` array. Each payload carries `status` (`success` / `failed`) and
a `file` object with `is_success` and the nested `variant` (historical field for
the output preset). On failure, `file.url` is null and the reason is in
`message`. Use to unlock a per-output asset (e.g. a lossless download) the moment
it lands. Key on `file_id` (or `track_id` + `file.variant.index`).

This is the only webhook for outputs added to or changed on a track that is
already ready (`POST /v1/track/{id}/output`, reprocess): the track stays ready,
so Track Processing does not fire. `track_file.updated` means a live output was
regenerated over its previous file at the same path (`replaced: true`). A
failed regeneration that kept the old file sends `track_file.failed` with
`previous_kept: true` and `file` = the old, still-served file — do not take
the output offline in that case. Payloads also carry `job_id` (matches the
add/change response) and `output` (`index`, `output_type_id`,
`is_track_output`). When an agent adds or changes outputs for a backend that
must react, suggest setting this URL (`adn_set_webhooks`, `webhook_url_file`).

## Collection Sync (`collection.created` / `collection.updated` / `collection.deleted`)

Keep a local mirror of your collections. Upsert on create/update; on delete,
remove your copy (AudioDN removes the collection's tracks and files with it). Key
on `collection_id` and the collection's `updated_at` rather than arrival order.

## Handler shape

```js
app.post('/webhooks/audiodn', (req, res) => {
  res.sendStatus(200) // acknowledge fast, then process async
  const { event } = req.body
  // branch on event / status; upsert or unlock by ID; stay idempotent
})
```

Canonical: https://audiodelivery.net/docs/webhooks/track-processing/,
https://audiodelivery.net/docs/webhooks/outputs/,
https://audiodelivery.net/docs/webhooks/collection-sync/
Cross-check via MCP `adn_get_guide` topic `webhooks`.
