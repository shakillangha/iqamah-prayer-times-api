// Today's prayer times for a place, with Node 18+ (or Deno, or a browser).
//   node today.mjs 41.88 -87.63
const [lat = "41.88", lon = "-87.63"] = process.argv.slice(2);

// Ask for the whole month (or year) once and cache it: calculated times never change.
const now = new Date();
const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
const url = `https://api.iqamah.net/v1/times/${lat},${lon}/${month}.json`;

const res = await fetch(url, { headers: { "user-agent": "my-app/1.0 (you@example.org)" } });
if (!res.ok) throw new Error(`${res.status}: ${(await res.json()).error?.message}`);
const doc = await res.json();

// The day's date where the place is, not where this code runs.
const today = new Intl.DateTimeFormat("en-CA", { timeZone: doc.location.tz }).format(now);
const day = doc.days.find((d) => d.date === today);
console.log(`${today} (${doc.location.tz}), ${doc.method.name}`);
for (const p of ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]) console.log(`  ${p.padEnd(8)} ${day[p]}`);

// Required attribution: display directly beside the timetable wherever shown (https://api.iqamah.net/docs#terms).
if (doc.source?.attribution) console.log(`Source: ${doc.source.attribution}`);
console.log(`${doc.attribution.text} — ${doc.attribution.url}`);
