// Build data/average-wages.csv from archive/av-an-wage.csv (OECD SDMX-CSV with labels).
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// One row per country and year. Three measures, values copied unchanged from OECD:
//   wage_usd_ppp_constant  PRICE_BASE=Q, UNIT_MEASURE=USD_PPP  constant prices, constant USD PPPs
//   wage_ncu_constant      PRICE_BASE=Q, UNIT_MEASURE=<currency>  constant prices, national currency
//   wage_ncu_current       PRICE_BASE=V, UNIT_MEASURE=<currency>  current prices, national currency
// The OECD-average aggregate (REF_AREA=OECD) is left out so that every row is a country.
// The build stops if the structure changes, a key is duplicated, a value is not positive,
// a country has more than one national currency, the base period is not the expected one,
// constant and current national-currency values differ in the base year, the ratio between
// the two constant-price series (the PPP rate) is not fixed for a country, or the list of
// USD PPP observations without a national-currency counterpart is not the hand-checked list.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE_YEAR = "2025";

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const fail = (msg) => { console.error(`build: ${msg}`); process.exit(1); };

const [header, ...body] = parseCSV(readFileSync(join(ROOT, "archive", "av-an-wage.csv"), "utf8"));
// Labelled SDMX-CSV repeats column names (code then label); take the first occurrence for codes.
const col = (name) => { const i = header.indexOf(name); if (i < 0) fail(`missing column ${name}`); return i; };
const C = Object.fromEntries(["STRUCTURE_ID", "REF_AREA", "MEASURE", "UNIT_MEASURE", "PAY_PERIOD", "PRICE_BASE", "AGGREGATION_OPERATION", "SEX", "TIME_PERIOD", "OBS_VALUE", "BASE_PER", "OBS_STATUS"].map((n) => [n, col(n)]));
const AREA_LABEL = C.REF_AREA + 1; // "Reference area"
if (header[AREA_LABEL] !== "Reference area") fail("unexpected label column for REF_AREA");

const expect = { STRUCTURE_ID: "OECD.ELS.SAE:DSD_EARNINGS@AV_AN_WAGE(1.0)", MEASURE: "WG", PAY_PERIOD: "A", AGGREGATION_OPERATION: "MEAN", SEX: "_Z", OBS_STATUS: "A" };

const names = new Map(), currency = new Map(), base = new Map(), cells = new Map();
let aggregate = 0;
for (const r of body) {
  if (r.length < header.length) continue;
  for (const [k, v] of Object.entries(expect)) if (r[C[k]] !== v) fail(`${k}=${r[C[k]]}, expected ${v}`);
  const area = r[C.REF_AREA], year = r[C.TIME_PERIOD], unit = r[C.UNIT_MEASURE], price = r[C.PRICE_BASE];
  if (area === "OECD") { aggregate++; continue; }
  if (!/^[A-Z]{3}$/.test(area)) fail(`unexpected area ${area}`);
  if (!/^(19|20)\d\d$/.test(year)) fail(`bad year ${year}`);
  const value = Number(r[C.OBS_VALUE]);
  if (!(value > 0)) fail(`non-positive value ${area} ${year}`);
  let measure;
  if (unit === "USD_PPP") { if (price !== "Q") fail(`USD_PPP at price base ${price}`); measure = "wage_usd_ppp_constant"; }
  else {
    if (currency.has(area) && currency.get(area) !== unit) fail(`${area} has two currencies`);
    currency.set(area, unit);
    measure = price === "Q" ? "wage_ncu_constant" : price === "V" ? "wage_ncu_current" : fail(`price base ${price}`);
  }
  // Base period: constant-price series carry 2025, except Iceland, which OECD leaves blank.
  const bp = r[C.BASE_PER];
  if (price === "V" && bp !== "") fail(`current prices with base period ${area}`);
  if (price === "Q") {
    if (bp !== BASE_YEAR && !(area === "ISL" && bp === "")) fail(`base period ${bp} for ${area}`);
    if (base.has(area) && base.get(area) !== bp) fail(`${area} mixes base periods`);
    base.set(area, bp);
  }
  names.set(area, r[AREA_LABEL]);
  const key = `${area}|${year}`;
  if (!cells.has(key)) cells.set(key, {});
  const cell = cells.get(key);
  if (measure in cell) fail(`duplicate ${measure} ${key}`);
  cell[measure] = r[C.OBS_VALUE];
}

// Checks across measures.
const byArea = new Map();
for (const [key, cell] of cells) { const [a, y] = key.split("|"); if (!byArea.has(a)) byArea.set(a, []); byArea.get(a).push([y, cell]); }
const pppOnly = [];
for (const [area, list] of byArea) {
  const ratios = [];
  for (const [y, c] of list) {
    if (y === BASE_YEAR && c.wage_ncu_constant && c.wage_ncu_current && Math.abs(c.wage_ncu_constant / c.wage_ncu_current - 1) > 1e-9)
      fail(`${area} ${y}: constant and current national-currency values differ in the base year`);
    if (c.wage_usd_ppp_constant && !c.wage_ncu_constant) pppOnly.push(`${area} ${y}`);
    if (c.wage_usd_ppp_constant && c.wage_ncu_constant && !(area === "TUR" && +y < 2009)) ratios.push(c.wage_ncu_constant / c.wage_usd_ppp_constant);
  }
  if (ratios.length && Math.max(...ratios) / Math.min(...ratios) - 1 > 1e-6) fail(`${area}: PPP ratio not fixed`);
}
// Hand-checked: USD PPP observations with no national-currency observation for that year.
// See README "Coverage and caveats". All but Costa Rica 2024 precede the national-currency series.
const EXPECTED_PPP_ONLY = [
  ...["1990", "1991", "1992", "1993", "1994", "1995", "1996", "1997"].map((y) => `TUR ${y}`),
  ...["1990", "1991", "1992", "1993", "1994"].map((y) => `ISR ${y}`),
  ...["1991", "1992", "1993", "1994"].map((y) => `EST ${y}`),
  "DEU 1990", "CHL 1995", "LVA 1995", "COL 1995", "CRI 2024",
].sort();
if (pppOnly.sort().join() !== EXPECTED_PPP_ONLY.join()) fail(`USD PPP-only observations changed: ${pppOnly.join(", ")}`);

// Publisher-assigned caution flag on the PPP value (not an OECD status). Anchor years such as TUR 2009 or CRI 2023 are not flagged.
const REPEATED = new Set([
  ...["1990", "1991", "1992", "1993", "1994", "1995", "1996", "1997"].map((y) => `TUR ${y}`),
  ...["1990", "1991", "1992", "1993", "1994"].map((y) => `ISR ${y}`),
  ...["1991", "1992", "1993", "1994"].map((y) => `EST ${y}`),
  "DEU 1990", "CRI 2024",
]);
const flagFor = (a, y) => {
  const k = `${a} ${y}`;
  if (a === "TUR" && +y >= 1998 && +y <= 2008) return "repeated_with_inconsistent_ncu";
  if (REPEATED.has(k)) return "repeated_without_ncu";
  if (EXPECTED_PPP_ONLY.includes(k)) return "ppp_without_ncu";
  return "";
};
const FIELDS = ["country_code", "country", "year", "wage_usd_ppp_constant", "wage_ncu_constant", "wage_ncu_current", "currency", "base_year", "ppp_quality_flag"];
const esc = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const rows = [...cells.entries()]
  .map(([key, c]) => { const [a, y] = key.split("|"); return { country_code: a, country: names.get(a), year: y, ...c, currency: currency.get(a) || "", base_year: base.get(a) ?? "", ppp_quality_flag: flagFor(a, y) }; })
  .sort((p, q) => p.country.localeCompare(q.country, "en") || p.year - q.year);
const out = [FIELDS.join(","), ...rows.map((r) => FIELDS.map((f) => esc(r[f] ?? "")).join(","))].join("\n") + "\n";
writeFileSync(join(ROOT, "data", "average-wages.csv"), out);
const count = (f) => rows.filter((r) => r[f]).length;
const flags = {}; for (const r of rows) if (r.ppp_quality_flag) flags[r.ppp_quality_flag] = (flags[r.ppp_quality_flag] || 0) + 1;
console.log(`ppp_quality_flag: ${JSON.stringify(flags)}`);
console.log(`average-wages.csv: ${rows.length} rows, ${byArea.size} countries; ${count("wage_usd_ppp_constant")} USD PPP, ${count("wage_ncu_constant")} constant NCU, ${count("wage_ncu_current")} current NCU values; ${aggregate} OECD-aggregate observations left out`);
