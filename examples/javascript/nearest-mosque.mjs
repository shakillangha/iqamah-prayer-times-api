// The nearest mosques to a place, then the first one's iqamah times today.
//   node nearest-mosque.mjs 51.52 -0.07
const [lat = "51.52", lon = "-0.07"] = process.argv.slice(2);
const get = async (url) => {
  const res = await fetch(url, { headers: { "user-agent": "my-app/1.0 (you@example.com)" } });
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
    // iqamah.text is exactly what the mosque published; iqamah.time is set when it is a clock time.
    const iqamah = t.iqamah ? t.iqamah.text : "-";
    const azaan = t.azaan.mosque?.text ?? t.azaan.official ?? t.azaan.calculated;
    console.log(`  ${p.padEnd(8)} azaan ${String(azaan).padEnd(10)} iqamah ${iqamah}`);
  }
  for (const j of today.jumuah) console.log(`  jumuah   ${j.prayer?.text ?? j.khutbah?.text}${j.location ? ` (${j.location})` : ""}`);
}
