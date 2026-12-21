// Writes splits-calendar.json from the Nasdaq split calendar (Jan 1 onward).
// The EC2 collector cannot reach api.nasdaq.com, so it reads this file instead:
//   node scripts/fetch-splits-calendar.js [out.json]
// then copy the result to web/data/splits-calendar.json on the server.
const fs = require("fs");
const out = process.argv[2] || "splits-calendar.json";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
(async () => {
  const year = new Date().getUTCFullYear();
  const r = await fetch(`https://api.nasdaq.com/api/calendar/splits?date=${year}-01-01`, {
    headers: { "User-Agent": UA, Accept: "application/json", Origin: "https://www.nasdaq.com", Referer: "https://www.nasdaq.com/" },
  });
  if (!r.ok) throw new Error("nasdaq status " + r.status);
  const j = await r.json();
  const rows = [];
  for (const row of (j.data && j.data.rows) || []) {
    const m = /([\d.,]+)\s*:\s*([\d.,]+)/.exec(row.ratio || "");
    const d = /^(\d+)\/(\d+)\/(\d{4})$/.exec((row.executionDate || "").trim());
    if (!m || !d) continue;
    const num = parseFloat(m[1].replace(/,/g, "")), den = parseFloat(m[2].replace(/,/g, ""));
    if (!(num > 0 && den > 0) || num === den) continue;
    rows.push({ symbol: row.symbol.trim().toUpperCase(), date: `${d[3]}-${d[1].padStart(2, "0")}-${d[2].padStart(2, "0")}`, factor: den / num });
  }
  fs.writeFileSync(out, JSON.stringify(rows));
  console.log("wrote", rows.length, "splits to", out);
})().catch((e) => { console.error(e); process.exit(1); });
