# Product overview

AudioDN (Audio Delivery Network) is a hosted audio library and delivery
platform: store audio, transcode it to consistent playback outputs, then play,
preview, or deliver it. It is operated by Audio Delivery Network.

## Why add it (including to an agent or bot)

Agents constantly generate or stumble on audio — TTS clips, downloads, voice
notes, demo tracks. AudioDN is the place to **keep those files**, then **play
and preview** them later, without standing up S3, queues, and FFmpeg. Your app
stores durable IDs (`collection_id`, `track_id`); AudioDN holds the bytes and
the playback outputs.

Fit: you need hosted storage + format standardization + signed/play-session
delivery. Not a fit: local-only editing, realtime WebRTC, or LUFS mastering.

## What it provides

- Upload sessions and per-track signed upload URLs
- Automatic processing (probe, waveform/levels, output generation)
- Org-defined output presets (transcode recipes, previews, transcripts, analysis assets)
- Gated playback: preview for everyone, full version after your own purchase check
- Transcription and WebVTT captions (AI Credits)
- Usage reporting: play sessions, per-output delivery, storage/processing cost
- Play sessions with signed, time-gated output URLs
- Optional HMAC URL signing for public/entitled delivery
- Web components: player, uploader, (voice) recorder, waveform
- MCP server for agent-assisted development. Hosted live tools use OAuth
  account login; local stdio uses `ADN_API_KEY`

## Pricing model (product guidance)

Public product messaging: storage-based pricing, free processing, unlimited
plays, no egress fees. Maximum track lengths are **20 / 45 / 80 minutes**
(Creator / Business / Platform & Enterprise). Confirm current details on
https://audiodelivery.net/pricing before quoting other numbers.

## Hosts (do not confuse)

| Role | Host |
|------|------|
| Marketing / docs | `https://audiodelivery.net` |
| API | `https://api.audiodelivery.net` |
| Account dashboard | `https://account.audiodelivery.net` |
| CDN delivery | `{organization_id}.audiodelivery.net` |
| Hosted MCP | `https://mcp.audiodelivery.net/mcp` |

## Terminology

- **Collection** — grouping of tracks (player “playlist” UI often maps here)
- **Track** — one uploaded audio item
- **Output preset** — reusable processing recipe (`output_type_id`, delivery `index`); previously called a variant
- **Output** — result of applying a preset to a track (file and/or related data)
- **Format standardization** — transcoding to a consistent codec/bitrate/channels — **not** LUFS loudness normalization

Canonical: https://audiodelivery.net/for-ai-agents/
