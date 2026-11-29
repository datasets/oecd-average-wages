// Download OECD average annual wages from the OECD Data Explorer SDMX API
// (https://sdmx.oecd.org/public/rest/, no key) into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Dataflow OECD.ELS.SAE:DSD_EARNINGS@AV_AN_WAGE, "Average annual wages": average annual
// wages per full-time and full-year equivalent dependent employee, total economy. The whole
// dataflow is small (about 4,000 observations), so all of it is downloaded: every country,
// in current prices in national currency, constant prices in national currency, and constant
// prices at constant USD PPPs.
//
// Writes archive/av-an-wage.csv (SDMX-CSV with labels), archive/av-an-wage-structure.xml
// archive/average-wages-method.pdf (OECD's methodology note) and archive/sources.json (URL, bytes, sha256, date).
// Requests carry an identified User-Agent with a project contact; no personal details.

import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://sdmx.oecd.org/public/rest";
const AGENCY = "OECD.ELS.SAE";
const FLOW = "DSD_EARNINGS@AV_AN_WAGE";

const sha = (b) => createHash("sha256").update(b).digest("hex");

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (attempt >= 5) throw new Error(`${url}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 15000 * attempt));
    }
  }
}

async function latestVersion(agency, id) {
  const xml = (await get(`${API}/dataflow/${agency}/${id}/all`)).toString("utf8");
  const versions = [...xml.matchAll(/<structure:Dataflow [^>]*version="([^"]+)"/g)].map((m) => m[1]);
  if (!versions.length) throw new Error(`no versions listed for ${id}`);
  const n = (v) => v.split(".").map(Number);
  versions.sort((a, b) => { const [x, y] = [n(a), n(b)]; for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; });
  return { latest: versions.at(-1), all: versions };
}

const files = [];
const save = (name, buf, url, extra = {}) => {
  writeFileSync(join(ARCHIVE, name), buf);
  files.push({ name, url, bytes: buf.length, sha256: sha(buf), ...extra });
};

const { latest: version, all } = await latestVersion(AGENCY, FLOW);
const structureUrl = `${API}/dataflow/${AGENCY}/${FLOW}/${version}?references=all`;
const dataUrl = `${API}/data/${AGENCY},${FLOW},${version}/all?dimensionAtObservation=AllDimensions&format=csvfilewithlabels`;
const data = await get(dataUrl);
const text = data.toString("utf8");
if (!/^(STRUCTURE|DATAFLOW),/.test(text)) throw new Error(`not SDMX-CSV: ${text.slice(0, 120)}`);
const rows = text.trim().split("\n").length - 1;
save("av-an-wage.csv", data, dataUrl, { dataflow: `${AGENCY}:${FLOW}(${version})`, versionsListed: all, rows });
save("av-an-wage-structure.xml", await get(structureUrl), structureUrl, { dataflow: `${AGENCY}:${FLOW}(${version})` });
// OECD's methodology note linked from the dataflow description (AVERAGE_WAGES.pdf, which
// redirects to the OECD Employment Outlook 2023 support materials).
const methodUrl = "https://www.oecd.org/content/dam/oecd/en/publications/support-materials/2023/07/oecd-employment-outlook-2023_904bcef3/average_wages.pdf";
save("average-wages-method.pdf", await get(methodUrl), methodUrl, { linkedAs: "http://www.oecd.org/els/emp/AVERAGE_WAGES.pdf" });
console.log(`${FLOW} v${version} (versions listed: ${all.join(", ")}): ${rows} observations`);

writeFileSync(
  join(ARCHIVE, "sources.json"),
  JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files }, null, 2) + "\n",
);
