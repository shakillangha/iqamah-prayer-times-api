# Iqamah Prayer Times API

A free prayer times API: no key, no sign-up, open to any website (CORS), cached at the edge. It gives you:

- **Azaan (adhan) times for any place on Earth,** by month or by year, with 13 calculation methods, Shafi'i or Hanafi Asr, custom angles, and the usual method for each country by default.
- **Official national timetables** where an authority publishes them, served exactly as published (Malaysia's JAKIM e-Solat, all 60 zones, today).
- **Mosque iqamah and Jumu'ah times,** exactly as each mosque publishes them, for mosques in the [Iqamah](https://iqamah.org) network, plus a search for mosques near a point. No other prayer times API has these.
- **Calendar feeds** to subscribe to in Google Calendar, Apple Calendar or Outlook.
- **A browser script** that calculates the same times on the page, with a ready-made widget.
- **Prayer names in 8 languages:** English, Arabic, Urdu, Bengali, Turkish, Malay, Indonesian and French.

It is the same data and calculation as the Iqamah apps for iPhone, Android, Apple Watch and TV.

- Documentation: **https://api.iqamah.net/docs**
- OpenAPI 3.1: https://api.iqamah.net/openapi.json
- Summary for AI assistants: https://api.iqamah.net/llms.txt

## Try it

```sh
# This month in Chicago
curl https://api.iqamah.net/v1/times/41.88,-87.63/2026-11.json

# Mosques near Brick Lane, London
curl https://api.iqamah.net/v1/mosques/near/51.52,-0.07.json

# One mosque's iqamah and Jumu'ah times
curl https://api.iqamah.net/v1/mosque/00ceaf52-f4eb-4863-a7b6-d363ca933a64.json
```

| Endpoint | Returns |
| --- | --- |
| `GET /v1/times/{lat},{lon}/{yyyy-mm}.json` | A month of times for a point |
| `GET /v1/times/{lat},{lon}/{yyyy}.json` | A year (fetch once; it never changes) |
| `GET /v1/ics/{lat},{lon}.ics` | A calendar feed of the next 60 days |
| `GET /v1/mosques/near/{lat},{lon}.json` | Mosques near a point, nearest first |
| `GET /v1/mosque/{id}.json` | A mosque's iqamah and Jumu'ah times, with azaan from the mosque, the official authority and the calculation |
| `GET /v1/methods.json` | Methods, their angles and each country's default |
| `GET /embed/v1.js` | The calculation in the browser, plus a widget |

Parameters include `method`, `asr`, `highlat`, `fajr_angle`, `isha_angle`, `tz`, `lang` and `source`; see the [documentation](https://api.iqamah.net/docs).

## Examples

| Folder | What it does |
| --- | --- |
| [`examples/javascript`](examples/javascript) | Today's times (`today.mjs`), and the nearest mosques with one mosque's iqamah times (`nearest-mosque.mjs`). Node 18+, no dependencies. |
| [`examples/python`](examples/python) | Today's times with only the standard library. |
| [`examples/web`](examples/web) | The drop-in widget and `IqamahTimes.today()` on a web page. |
| [`examples/home-assistant`](examples/home-assistant) | Prayer times and a mosque's iqamah times as Home Assistant sensors, and a blueprint that plays the azaan at those times ([import it](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fshakillangha%2Fiqamah-prayer-times-api%2Fblob%2Fmain%2Fexamples%2Fhome-assistant%2Fazaan_at_prayer_times.yaml)). Tested on Home Assistant 2026.2. |
| [`examples/esp32`](examples/esp32) | The next prayer on an ESP32, a starting point for an azaan clock (not yet tested on hardware). |

### Calendar

Subscribe to `https://api.iqamah.net/v1/ics/{lat},{lon}.ics` (for example `https://api.iqamah.net/v1/ics/41.88,-87.63.ics`):

- **Google Calendar:** Other calendars › From URL
- **Apple Calendar:** File › New Calendar Subscription
- **Outlook:** Add calendar › Subscribe from web

## Using it well

- **Cache what you fetch.** Ask for a month or a year, not a day, and keep it: calculated times never change. On a web page, use the browser script instead of calling the API from every visitor.
- **Use canonical URLs.** Coordinates are rounded to 2 decimals (about 1 km) and other spellings get a `301`; follow it and keep the canonical URL.
- **Send a User-Agent** that names your app or site, so we can reach you before blocking anything.
- Uncached requests are rate-limited per client (`429` with `Retry-After`).

## Terms

Free for any use, personal or commercial. Wherever you show the data, credit "Prayer times by Iqamah" linked to https://iqamah.org (each answer carries it in `attribution`), and show an official timetable's attribution with its times. Don't republish the data as your own dataset, feed or API without written permission. Iqamah may list sites and apps that use the API, with their name and logo; opt out at api@iqamah.org. Mosque times are as each mosque publishes them and can be out of date; the mosque's own announcement is the authority. Provided as is, without warranty. Full terms: https://api.iqamah.net/docs#terms

## Contact

- Developers: api@iqamah.org
- Abuse or a block: support@iqamah.org
- The examples in this repository are MIT-licensed; issues and pull requests are welcome.
