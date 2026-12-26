# Iqamah Prayer Times API

A CORS-open prayer times API cached at the edge, powering the [Iqamah](https://iqamah.org) apps for iPhone, Android, Apple Watch, Smart TV, and [Shamil by Iqamah](https://shamil.iqamah.net) masjid websites. **Calculated azaan times and official national timetables are free and keyless for non-commercial projects; masjid-published azaan/iqamah, directory, events, and janazah endpoints require an API key** (free for masajid, non-profits, and personal displays via `api@iqamah.org`).

It gives you:

- **Azaan (adhan) times for any place on Earth,** by month or by year, with **27 calculation methods** (global conventions plus 13 national authorities and religious boards), Shafi'i or Hanafi Asr, custom twilight angles, and country/province defaults.
- **11 official national timetables** served directly as published by each authority: Malaysia (JAKIM), Indonesia (Kemenag), Kazakhstan (Muftyat), Morocco (Habous), Singapore (MUIS), Uzbekistan (Muslim Board), Turkey (Diyanet), UAE (Awqaf), Qatar (Ministry of Awqaf), Oman (MARA), and Algeria (MARW).
- **Mosque iqamah & Jumu'ah times, bulletins/events, and janazah notices** across 61,000+ masajid (4,900+ with live iqamah schedules) in the Iqamah network, plus nearby mosque search.
- **Remote MCP server (`POST /mcp`)** (`org.iqamah/prayer-times`) for Claude, ChatGPT, Cursor, and other AI assistants.
- **Calendar feeds (`.ics`)** to subscribe to in Google Calendar, Apple Calendar, or Outlook.
- **A zero-request browser script (`/embed/v1.js`)** that calculates the same times locally on your page, plus a drop-in widget.
- **Prayer names & Hijri dates in 8 languages:** English, Arabic, Urdu, Bengali, Turkish, Malay, Indonesian, and French.

> **Building for a masjid or looking for a phone widget? No code needed:**
> - **Masajid & webmasters:** Launch a 100% free, ad-free mosque website or 2-line embeddable prayer timetable at **[shamil.iqamah.net](https://shamil.iqamah.net/)** (embed directly: **[shamil.iqamah.net/?mode=embed](https://shamil.iqamah.net/?mode=embed)**).
> - **Phone & Apple Watch widgets:** Get free iOS & Android prayer widgets at **[iqamah.org/widgets](https://iqamah.org/widgets/)**.

- Documentation & full terms: **https://api.iqamah.net/docs**
- OpenAPI 3.1: https://api.iqamah.net/openapi.json
- Summary for AI assistants: https://api.iqamah.net/llms.txt

## Try it

```sh
# This month in Chicago (azaan times)
curl -A "my-app/1.0 (you@example.org)" https://api.iqamah.net/v1/times/41.88,-87.63/2026-11.json

# Mosques near Brick Lane, London (API key required; transition notice through 2027-01-18)
curl -H "X-API-Key: $IQAMAH_API_KEY" -A "my-app/1.0 (you@example.org)" https://api.iqamah.net/v1/mosques/near/51.52,-0.07.json

# One mosque's iqamah, Jumu'ah, announcements, events & janazah (API key required)
curl -H "X-API-Key: $IQAMAH_API_KEY" -A "my-app/1.0 (you@example.org)" https://api.iqamah.net/v1/mosque/00ceaf52-f4eb-4863-a7b6-d363ca933a64.json

# Upcoming janazah prayers near a point (API key required)
curl -H "X-API-Key: $IQAMAH_API_KEY" -A "my-app/1.0 (you@example.org)" https://api.iqamah.net/v1/janazah/near/51.52,-0.07.json
```

| Endpoint | Returns |
| --- | --- |
| `GET /v1/times/{lat},{lon}/{yyyy-mm}.json` | A month of azaan times for a point (calculated or official authority timetable) |
| `GET /v1/times/{lat},{lon}/{yyyy}.json` | A full year of azaan times (fetch once; it never changes) |
| `GET /v1/ics/{lat},{lon}.ics` | A 60-day calendar subscription feed |
| `GET /v1/methods.json` | All 27 methods, angles, Asr defaults, and per-country/region defaults |
| `GET /v1/mosques/near/{lat},{lon}.json` | Mosques near a point, nearest first (`radius_km`, `limit`, `q`) — **API key required** |
| `GET /v1/mosque/{id}.json` | A mosque's published azaan, iqamah & Jumu'ah times, `bulletin` (announcements, programs, events), and `janazah` — **API key required** |
| `GET /v1/janazah/near/{lat},{lon}.json` | Upcoming janazah (funeral) prayers near a point (`radius_km`: 10, 25, or 50) — **API key required** |
| `POST /mcp` | Remote MCP server for AI assistants (`get_prayer_times`, `find_mosques_near`, `get_mosque_times`) |
| `GET /openapi.json` | OpenAPI 3.1 schema for code generators and API tools |
| `GET /embed/v1.js` | Browser calculation library + drop-in prayer times widget |

Parameters include `method`, `asr`, `highlat`, `fajr_angle`, `isha_angle`, `tz`, and `lang`; see the [full documentation](https://api.iqamah.net/docs).

## Examples

| Folder | What it does |
| --- | --- |
| [`examples/javascript`](examples/javascript) | Today's azaan times (`today.mjs`), and nearest mosques + a mosque's iqamah/Jumu'ah times (`nearest-mosque.mjs`). Node 18+, no dependencies. |
| [`examples/python`](examples/python) | Today's azaan times using only the Python standard library. |
| [`examples/web`](examples/web) | The drop-in widget and `IqamahTimes.today()` on a web page. |
| [`examples/home-assistant`](examples/home-assistant) | Prayer times and a mosque's iqamah times as Home Assistant sensors, plus a blueprint that plays the azaan at those times ([import it](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fshakillangha%2Fiqamah-prayer-times-api%2Fblob%2Fmain%2Fexamples%2Fhome-assistant%2Fazaan_at_prayer_times.yaml)). Tested on Home Assistant 2026.2. |
| [`examples/esp32`](examples/esp32) | The next prayer on an ESP32 — a starting point for a personal/home azaan clock (not yet tested on hardware). |

### AI assistants (MCP)

Connect any MCP client (Claude, ChatGPT, Cursor, etc.) to **`https://api.iqamah.net/mcp`** (Streamable HTTP, no sign-in; listed in the official MCP registry as `org.iqamah/prayer-times`). It exposes `get_prayer_times`, `find_mosques_near` (up to 5 nearby mosques), and `get_mosque_times` (up to 3 days) strictly for individual AI assistant conversations (capped at 8 masjid tool calls/min per IP — using MCP as an app backend is prohibited).

### Calendar feed

Subscribe to `https://api.iqamah.net/v1/ics/{lat},{lon}.ics` (for example `https://api.iqamah.net/v1/ics/41.88,-87.63.ics`):

- **Google Calendar:** Other calendars › From URL
- **Apple Calendar:** File › New Calendar Subscription
- **Outlook:** Add calendar › Subscribe from web

## Using it well

- **Cache what you fetch.** Ask for a month or a year, not a day, and cache it locally: calculated times never change. On a web page, use `/embed/v1.js` instead of calling the API from every visitor's browser.
- **Follow redirects and keep canonical URLs.** Coordinates are rounded to 2 decimals (about 1 km), parameters are sorted, and defaults are dropped; non-canonical URLs return `301`.
- **Send an identifying `User-Agent`** that names your app or site and how to reach you, e.g. `MyApp/1.2 (you@example.org)`. We write to you there before anything changes for your client.
- **Respect rate limits.** Uncached compute endpoints are rate-limited per IP, and masjid data endpoints (`/v1/mosque/*`, `/v1/mosques/near/*`, `/v1/janazah/*`) are strictly rate-limited per IP (20 req/min on both cache hits and misses). Past a limit the API returns `429` with `Retry-After`.
- **Handle `notice` fields gracefully.** If a JSON response includes a top-level `notice` object (`credit_required` or `terms_violation`), follow the instructions and reply to `api@iqamah.org` before `reply_by` (30-day window; see [api.iqamah.net/docs#credit](https://api.iqamah.net/docs#credit)).

## Terms of use & licensing

Iqamah is 100% free with zero ads. Our API terms separate **calculated azaan times** from our **curated masjid dataset** — read the full terms at **[api.iqamah.net/docs#terms](https://api.iqamah.net/docs#terms)**:

- **Azaan times (`/v1/times/*`, `/v1/ics/*`, `/v1/methods.json`, `/embed/v1.js`):** **Keyless and free** for **personal, masjid, non-profit, community, and educational** projects. **Commercial use** (paid, subscription, ad-supported, or commercial hardware/products) requires prior written permission from **api@iqamah.org** (decided case by case).
- **Masjid-published azaan & iqamah times, Jumu'ah, directory, bulletins/events, and janazah notices (`/v1/mosque/*`, `/v1/mosques/near/*`, `/v1/janazah/near/*`):**
  - **API key required** (`X-API-Key: <key>` or `Authorization: Bearer <key>`). Existing unkeyed callers receive a 30-day transition notice through **18 January 2027** before keyless calls return `401 api_key_required`.
  - **Free API keys** are issued for **masajid** (showing their own times and announcements), **non-profits and community websites**, and **personal or home displays** (Home Assistant, ESP32, wall boards, personal scripts).
  - **Prior written agreement / commercial license required** for **commercial products or hardware** and **competing consumer prayer, mosque-finder, or Islamic companion apps** (whether free, ad-supported, or paid/subscription). Contact **api@iqamah.org** before integrating.
- **AI assistants (`POST /mcp`):** Keyless for individual AI assistant queries only (capped to 5 nearby mosques, 3 days, and 8 masjid tool calls/min per IP).
- **No bulk scraping or mirroring.** Do not crawl, enumerate, scrape across multiple cities/regions, or copy Iqamah's mosque directory, iqamah schedules, bulletins/events, or janazah notices in bulk to build or enrich your own database, cache, feed, or API. Never republish janazah notices detached from their masjid.
- **Prominent adjacent credit is required.** Wherever you show data from the API, display **"Prayer times by Iqamah"** linked to **https://iqamah.org** *directly beside the timetable or data* where users can clearly see and tap it (not hidden in an About or Settings screen). Every JSON response provides this in `attribution`. Keep the credit visible in `/embed/v1.js`. AI/voice assistants must state the times come from Iqamah (`iqamah.org`).
- **Credit official authorities and masajid.** Show `source.attribution` alongside official national timetables, and present mosque iqamah times, announcements, programs, and events as the mosque's own without altering their meaning.
- **Showcase right & warranty.** Iqamah may list apps and sites that use the API (opt out anytime at `api@iqamah.org`). Mosque times are as each mosque publishes them and can be out of date (`status` indicates freshness); the mosque's own announcement is the authority. Provided as is, without warranty.

### Requesting written permission or commercial licensing

If you are building a commercial product, hardware device, or consumer app that wants to use the Iqamah API (azaan or masjid/iqamah endpoints), email **api@iqamah.org** with:

1. Your app/product/organization name and website or store link
2. Monetization model (free, ad-supported, paid/hardware, non-profit, etc.)
3. Which endpoints you need, expected request/sync cadence, and caching strategy
4. The `User-Agent` header your client will send
5. Where visible Iqamah attribution (and, where applicable, a link to [shamil.iqamah.net](https://shamil.iqamah.net) for masajid missing timings) will appear

## Contact

- Developers & licensing: **api@iqamah.org**
- Block appeals or abuse reports: **support@iqamah.org**
- The examples in this repository are MIT-licensed; issues and pull requests are welcome.
