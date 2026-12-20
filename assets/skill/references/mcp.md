# MCP: setup, intents, reporting, billing

The AudioDN MCP server can do almost everything a user needs without the
dashboard. Prefer it over hand-written API calls when it is connected.

## Setup (hosted first)

- **Hosted:** `https://mcp.audiodelivery.net/mcp`, no Authorization header. The
  client runs MCP OAuth: the user signs in (or signs up) at
  account.audiodelivery.net, picks an organization, and Allows. OAuth onboarding
  covers sign-up, organization setup, recommended output presets, and an
  optional trial. It mints a revocable API Access key named `MCP · …`
  (disconnect: `adn_list_api_keys` → `adn_revoke_api_key`, or delete it in the
  dashboard).
- Signed out, the docs tools (`adn_about`, `adn_search_docs`,
  `adn_list_operations`, `adn_get_operation`, `adn_get_guide`,
  `adn_list_output_types`), the embed builders and `adn_sign_in` work. Any live
  tool returns 401 so the client starts OAuth; `adn_sign_in` does it on purpose.
- Pasted API Access keys are **rejected** on the hosted endpoint. Local stdio
  (`npx -y @audiodn/mcp`) is the path that reads `ADN_API_KEY` from the
  environment. Never write the key into the repo.
- Hosts that support MCP prompts show `preview-then-full`, `add-player`,
  `collect-uploads`, `output-presets`, `transcribe`, `usage-report`.

## Other languages

Users may ask in any language. Reply in theirs and map words to concepts:
aperçu / vista previa / Vorschau → preview; version complète / versión completa /
Vollversion → full version; transcription / transcripción / Transkript →
transcript; lecteur / reproductor → player; album / playlist → collection;
format / qualité / bitrate → output preset. Pass `locale` (`en`, `fr`, `es`,
`de`) to embeds for pages in those languages.

## Intent → tools

| User asks | Tools |
|---|---|
| Find / list my tracks | `adn_find_resource` (by name, whole org), `adn_list_tracks` (`q`, `collection_id`, `creator_id`; REST `GET /v1/track`) |
| Upload this file | `adn_create_track` → PUT bytes to `track_upload.upload_url` → `adn_wait_for_processing`. Many files: `adn_create_upload_session` + `adn_create_track_in_upload_session` |
| Player on my page | `adn_create_client_key` (player, `output_indexes`) → `adn_build_player_embed` |
| Preview for everyone, full after purchase | `adn_setup_gated_playback` (`references/gated-playback.md`) |
| Let visitors upload / record | `adn_create_client_key` (uploader) → `adn_build_uploader_embed` / `adn_build_recorder_embed` |
| Formats, previews, quality | `adn_list_output_presets` → `adn_create_output_preset` or `adn_apply_output_preset_category`; one track: `adn_create_track_output` (`references/processing-and-outputs.md`) |
| Transcribe / captions | `adn_transcribe_track` → `adn_get_transcript` (`references/transcription.md`) |
| Change one track's output ("preview 65 s", "from 1:10 to 2:15", "hq at 192k") | `adn_find_resource` → `adn_change_track_output` (waits for the result); undo `adn_remove_track_output` |
| An output failed, or regenerate one | `adn_reprocess_track` (failed/missing by default, or `output_indexes`) → `adn_wait_for_processing` |
| Notify my backend | `adn_set_webhooks`, `adn_test_webhook` (`references/webhooks.md`) |
| Mobile app | `adn_get_guide` topic `native-playback` |

Readiness: `adn_get_processing` / `adn_wait_for_processing`, not
`adn_get_track` alone. `pending` means call again with the same ids. Deletes
take `dry_run=true`; confirm with the user before a real delete.

## Reporting

Say which metric you used; data lags about an hour.

| Question | Tool | REST |
|---|---|---|
| How many plays | `adn_get_plays` — play sessions started, by collection, track, creator, or day | `GET /v1/usage/plays` |
| Preview vs full, bandwidth | `adn_get_delivery` — file requests and bytes by output, track, or day | `GET /v1/usage/delivery` |
| Storage, processing, cost | `adn_get_usage` — per day or month | `GET /v1/usage` |
| Uploads | `adn_get_upload_stats` | `GET /v1/usage/uploads` |
| AI (transcription) spend | `adn_get_ai_spend` | `GET /v1/usage/ai` |

Plays from directly signed (HMAC) URLs are not counted as play sessions.
All usage endpoints need the full API Access key.

## Plan, trial, billing, credits

- `adn_get_subscription` (plan, trial status), `adn_list_plans`,
  `adn_list_transactions`.
- `adn_create_checkout` needs `plan_price_id` (or `plan_id`) plus
  `success_url` and `cancel_url`; `adn_create_billing_portal` needs
  `return_url`. Both return a Stripe URL for the user to open — entering a card
  is the one step the agent cannot do.
- AI Credits: `adn_get_ai_credits`, `adn_get_ai_credit_rates`,
  `adn_get_ai_credit_activity`, `adn_create_ai_credits_topup`
  (`amount_cents`, `success_url`, `cancel_url`).
- Dashboard-only: URL Signing keys and team members.

Canonical: https://audiodelivery.net/docs/mcp and
https://audiodelivery.net/docs/mcp/tools
