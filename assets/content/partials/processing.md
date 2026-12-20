## Processing and readiness

After the bytes are uploaded, AudioDN processes the track: probing, waveform
generation, output preset transcodes/previews, optional fallback processing, and cover
extraction. This takes time, so a track is not playable the instant it uploads.

Determine readiness in one of two ways:

- **Poll**: `GET /v1/track/{track_id}/processing` or `GET /v1/track/{track_id}`
  (server, Bearer; MCP `adn_wait_for_processing`) until
  `track.track_status_id === 'ready'` (or a terminal state like `incomplete`,
  `error`, `init_error`).
- **Webhook** (preferred in production): react to the Track Processing webhook,
  which fires on terminal outcomes / when the file set is complete — not on every
  transitional status.

Never build a playback experience that assumes a just-uploaded track is ready.
Output presets (`hq`, `lq`, `preview`, `transcript`, …) apply to new uploads;
create one with `apply_to_existing: true` to also process the existing library.
See `references/processing-and-outputs.md` and `references/transcription.md` in
the Skill.
