# Web components

Package: `@audiodn/components` (0.7.0+)
CDN example: `unpkg.com/@audiodn/components@latest/dist/{player,uploader,recorder,waveform}.js`
(pin a version such as `@0.7.0` in production).

MCP builds paste-ready HTML offline (no account needed):
`adn_build_player_embed`, `adn_build_uploader_embed`, `adn_build_recorder_embed`.
They take `theme`, `locale`, `accent_color`, and `css_vars` and emit only real
attributes. `adn_get_guide` topic `web-components` lists every attribute,
event, and `--adn-*` variable — treat it as the current reference.

Every component takes **one** of two credential inputs — set exactly one, never
both, and never an API Access key.

- **`api-key`** — a scoped Client-Side Player/Uploader key. Minted in the
  dashboard or via `POST /v1/api_key` (see `references/authentication.md`).
  Long-lived (or `expires_at`-bounded), scoped by collection/track/creator/
  outputs; the component creates its own sessions and self-serves all API calls,
  no backend.
- **`play-session-id` / `upload-session-id`** — the server mints the session with
  an API Access key (applying entitlement checks) and passes only the session ID.
  Short-lived, per-listener / per-upload; the client holds no key.

Both inputs drive nearly identical API calls; only the credential differs. See
`references/choosing-an-integration.md` for how each maps to an upload/playback
terminal.

## `<audiodn-player>`

Key attributes:

- `api-key` **or** `play-session-id` (never both; never a server API Access key)
- `scope` — `track` | `collection`
- `id` — track or collection id matching scope
- `outputs` — comma-separated output preset indexes in priority order, e.g. `outputs="hq,lq"` (the first is the default; listeners can switch in the settings menu). Read by `@audiodn/components` 0.7.0 and later, including `@latest` on the CDN above.
- `variants` (and `output-indexes`) — deprecated aliases for `outputs`, still read. If an element sets `variants`, it wins over `outputs`, so remove it when switching.
- `size` — `x-small` | `small` | `regular` (default `regular`; applies to the `default` layout)
- `variant` — layout: `default` (full player) | `inline` (compact play/pause button with a clockwise progress ring + settings menu; shows no track info — surface it yourself). `height` sizes the inline button.
- `theme` — `auto` | `dark` | `light`; `locale` — `en` | `fr` | `es` | `de`
- `volume`, `autoplay`, `downloadable` (request only; the key/session must allow downloads)
- `session-ttl`
- `waveform-variant` (`vertical` | `reflection` | `wavy`), `waveform-height`,
  `waveform-line-color`, and other `waveform-*` attrs
- Events: `adn-session-refreshed`, `adn-session-expired`; notifications bubble
  as `adn-error`, `adn-success`, `adn-info`, `adn-warning`.
- Default accent is the track/collection/organization `player_color`.

## `<audiodn-uploader>`

- `api-key` **or** `upload-session-id` (never both)
- `collection-id` — omit when the key/session is already collection-scoped
- `accent-color`, `theme`, `locale`, `disabled`, `limit`
- Events: `files-selected`, `file-uploaded` (`{ file, trackId }` ⇒ bytes
  stored, **not** processing complete), `session-error`, `adn-session-*`

## `<audiodn-recorder>`

In-browser voice capture that uploads a **single** track — the microphone
counterpart to the uploader.

- `api-key` **or** `upload-session-id` (never both; never an API Access key)
- `collection-id` — omit when the key/session is already collection-scoped
- With `api-key`, it creates the upload session **and** the track in one request,
  then PUTs the recording (the single-file nested-`track` convenience).
- Filenames are generated from the UTC timestamp; the browser picks a supported
  mime type (Opus in WebM/Ogg, else MP4/AAC on Safari).
- `variant` (`panel` default / `regular` / `inline`), `accent-color`, `theme`,
  `locale`, `countdown`, `max-duration`, `height` (inline), `auto-hide`,
  `disabled`, `codec` (`opus` | `aac`), `bitrate` (kbps), `stereo`
- Events: `recording-started`, `recording-stopped` (`{ blob, duration }`),
  `recording-discarded`, `upload-progress` (`{ percent }`),
  `file-uploaded` (`{ trackId, fileName, blob }` ⇒ bytes stored, **not** ready),
  `session-error`, `adn-session-refreshed`, `adn-session-expired`.
- On `file-uploaded`, relay `trackId` (and, for later signed delivery, the stored
  `track.base_url`) to your server; then gate playback on processing readiness.

## `<audiodn-waveform>`

- JS property `levels`
- `variant` — `vertical` | `wavy` | `reflection`
- `height`, `line-width`, `line-color`, `gap`, `scale-strength`, `progress`, `duration`

## Theming

Set `--adn-*` custom properties on the element (inline `style` or page CSS such
as `audiodn-player { … }`); they cross the shadow DOM. Key ones:

| Variable | Changes |
|---|---|
| `--adn-color-accent` (+ `--adn-color-accent-rgb` as `r, g, b`) | buttons, progress, highlights |
| `--adn-color-accent-alt` | icon/text on the accent |
| `--adn-bg`, `--adn-bg-light` | background, raised surfaces |
| `--adn-color-font`, `--adn-color-font-muted` | text |
| `--adn-border-color`, `--adn-main-border` | border color; full border (e.g. `none`) |
| `--adn-radius`, `--adn-padding`, `--adn-gap` | shape and spacing |
| `--adn-box-shadow`, `--adn-font-family` | shadow; font (defaults to the page font) |

Per-part variables use prefixes such as `--adn-coverart-*`,
`--adn-playbutton-*`, `--adn-progress-*`, `--adn-tracklist-*`,
`--adn-waveform-*`; get the full list from the MCP guide rather than guessing.

Canonical: https://audiodelivery.net/docs/components/player (and uploader / recorder / waveform pages).
