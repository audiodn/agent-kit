# Troubleshooting

## Common agent mistakes

| Symptom | Fix |
|---------|-----|
| No `upload_url` after session create | Call `POST /v1/upload/{upload_session_id}/track` per file |
| 401 on upload track create | Do not send Bearer; the session ID is the credential |
| Upload PUT fails later | URL expired — create a new track in the session |
| Player silent after upload | Wait for `track_status_id === 'ready'` (or usable incomplete) |
| Client bundle contains Bearer | Move API Access usage to the server |
| `/v1/` on marketing host | Use `https://api.audiodelivery.net` |
| Invented endpoint | Check OpenAPI before generating unfamiliar calls |
| Component has both `api-key` and a session id | Pick one path per component: Client-Side `api-key` (Web) or `play-session-id`/`upload-session-id` (Hybrid) |
| Signed URL passed to `<audiodn-player>` | Player takes only a client key or `play-session-id`; use native `<audio>` for signed delivery |
| “Normalize loudness” request | Decline; offer format standardization via output presets instead |
| Public page plays the full track | Player key lacks `output_indexes`; mint one limited to `["preview"]` (`references/gated-playback.md`) |
| `outputs` ignored on the player | Element still sets `variants` (it wins); remove it. Needs components 0.7.0+ |
| New preset missing on old tracks | Org presets apply to new uploads; recreate with `apply_to_existing: true` or add a track output |
| 402 on transcribe | AI Credits too low; `adn_create_ai_credits_topup` |
| 401/403 from a client key on catalog/usage routes | Client keys only create play/upload sessions; call those routes server-side or via MCP |

## Security reminders

- Do not log Authorization headers or API keys.
- Confirm with the user before a real MCP delete. Deletes support `dry_run=true`.
- Prefer env vars / platform secret stores for all secrets.

## Validator

```bash
node skills/audiodn/scripts/validate-audiodn-project.mjs .
```

Configure ignores with `.audiodn-validate.json` or `audiodn-validate-ignore` on a line.

## MCP

- Hosted: `https://mcp.audiodelivery.net/mcp` — OAuth account login. Knowledge tools and embed builders work without an account. Live tools return 401 until OAuth completes (`adn_sign_in` starts it). Pasted API Access keys are rejected. See `references/mcp.md`.
- Local: `npx -y @audiodn/mcp` with `ADN_API_KEY` (knowledge tools work without a key)
- Registry: `net.audiodelivery/mcp`
