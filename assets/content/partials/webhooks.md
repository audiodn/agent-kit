## Webhooks

Configure webhooks to react to processing without polling — in the dashboard,
with `PUT /v1/organization/{organization_id}/webhooks` (full API Access key), or
with the MCP tools `adn_get_webhooks` / `adn_set_webhooks` / `adn_test_webhook`:

- **Track Processing** (`webhook_url`): fires when a track reaches a terminal
  status (`ready`, `incomplete`, `error`, `init_error`) or when its full file set
  is complete (`files_completed_at`) — not on transitional statuses.
- **Outputs** (`webhook_url_file`): fires once per generated output file with a
  status of `success`/`failed`.
- **Collection Sync**: collection create/update/delete events.

Bodies are currently unsigned — make handlers idempotent (deliveries can retry)
and key on track/output file IDs. See `references/webhooks.md` in the Skill.
