// The nearest mosques to a place, then the first one's iqamah times today.
//   IQAMAH_API_KEY=your-key node nearest-mosque.mjs 51.52 -0.07
//
// Note: Masjid/iqamah/events/janazah endpoints require an API key (transition
// notice through 2027-01-18). Free keys are available for masajid, non-profits,
// and personal/home displays via api@iqamah.org. Commercial use and competing
// consumer apps are not permitted without prior written agreement.
// Full terms: https://api.iqamah.net/docs#terms
const [lat = "51.52", lon = "-0.07"] = process.argv.slice(2);
const apiKey = process.env.IQAMAH_API_KEY || "";
const headers = { "user-agent": "my-app/1.0 (you@example.org)", ...(apiKey ? { "x-api-key": apiKey } : {}) };
const get = async (url) => {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

const near = await get(`https://api.iqamah.net/v1/mosques/near/${lat},${lon}.json?limit=5`);
for (const m of near.mosques) console.log(`${m.distance_km.toFixed(1).padStart(5)} km  ${m.name}${m.has_source ? "" : "  (no published times)"}`);

const withTimes = near.mosques.find((m) => m.has_source);
if (withTimes) {
  const mosque = await get(withTimes.url);
  const today = mosque.days[0];
  console.log(`\n${mosque.name}, ${today.date} (${mosque.status})`);
  for (const [p, t] of Object.entries(today.prayers)) {
    // iqamah.text is as the mosque published it; iqamah.time is 24-hour local time when available.
    // azaan.mosque is the mosque's own azaan (if published); azaan.method is the method/official azaan.
    const iqamah = t.iqamah ? t.iqamah.text : "-";
    const azaan = t.azaan.mosque?.text ?? t.azaan.method ?? "-";
    console.log(`  ${p.padEnd(8)} azaan ${String(azaan).padEnd(10)} iqamah ${iqamah}`);
  }
  for (const j of today.jumuah) console.log(`  jumuah   ${j.prayer?.text ?? j.khutbah?.text}${j.location ? ` (${j.location})` : ""}`);
  if (mosque.bulletin?.announcements?.length) {
    console.log(`\nAnnouncements (${mosque.bulletin.announcements.length}):`);
    for (const a of mosque.bulletin.announcements.slice(0, 3)) {
      const title = Object.values(a.title || {})[0] || "";
      if (title) console.log(`  - ${title}`);
    }
  }
  // Required attribution: display directly beside the timetable wherever shown.
  if (mosque.source?.attribution) console.log(`\nAzaan source: ${mosque.source.attribution}`);
  console.log(`${mosque.attribution.text} — ${mosque.attribution.url}`);
}
