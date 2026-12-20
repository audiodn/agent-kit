# Transcription and captions

A `transcribe` output turns speech into text. It produces a WebVTT captions file
(`{index}.vtt`, default index `transcript`, delivered like any output — include
the index in a play session's `output_indexes` to get a signed URL) and the
plain-text `track.transcription` plus `track.transcription_language`.

It spends **AI Credits** (`adn_get_ai_credits`, `adn_get_ai_credit_rates`). A
402 means the balance is too low; `adn_create_ai_credits_topup` returns a
payment URL.

## One track

MCP: `adn_transcribe_track { track_id, language?, diarize? }` →
`adn_wait_for_processing { target: "track_output", track_id, output_index: "transcript" }` →
`adn_get_transcript { track_id }`.

REST: `POST /v1/track/{track_id}/output`
`{ "output_type_id": "transcribe", "language": "fr", "diarize": true }`
(`index` defaults to `transcript`), then wait for that output and read
`GET /v1/track/{track_id}`.

- `language` is the **audio's** language (BCP-47: `en`, `es-419`, `fr-CA`,
  `pt-BR`, `ja`, …). Omit it or pass `auto` to detect. The language the user
  writes in does not matter.
- `diarize` labels speakers in the text.

## Every upload

`adn_apply_output_preset_category` (`POST /v1/output_preset/apply_category`)
with `podcasting` or `audiobooks` seeds a
transcription preset with the other recommended outputs. If it does not
appear, the organization must enable transcription (AI Credits) in the
dashboard under Output presets.

Uses: captions in a custom player (`<track kind="captions">` with the signed VTT
URL), searchable episode pages, show notes, accessibility. Spend:
`adn_get_ai_spend` (`GET /v1/usage/ai`).
