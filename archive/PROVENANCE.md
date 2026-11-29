# Provenance

Retrieved 2026-11-29 by `scripts/fetch.mjs` from the OECD Data Explorer SDMX API (https://sdmx.oecd.org/public/rest/). No key is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details.

## What was fetched

The dataflow was found by searching OECD's full dataflow list (`/dataflow/all/all/latest`) for the name "Average annual wages". The script lists the versions of the dataflow and uses the highest (1.0, the only one listed on 2026-11-29), then downloads all of its data as SDMX-CSV with codes and labels, and the structure (dataflow, data structure, codelists, `references=all`).

| File | What | Query | Observations |
|---|---|---|---|
| `av-an-wage.csv` | `OECD.ELS.SAE:DSD_EARNINGS@AV_AN_WAGE` v1.0, "Average annual wages" | `all` (the whole dataflow) | 4,031 |
| `av-an-wage-structure.xml` | the same, structure | `references=all` | |
| `average-wages-method.pdf` | OECD, "Comparable estimates of average wages per full-time equivalent employee", 2 pages, linked from the dataflow description as http://www.oecd.org/els/emp/AVERAGE_WAGES.pdf, which redirects to the OECD Employment Outlook 2023 support materials | | |

`sources.json` records each URL, size, sha256 and the retrieval date. Files are stored as downloaded.

OECD's dataflow description (from `av-an-wage-structure.xml`): "This dataset contains data on average annual wages per employee in full-time equivalent unit in the total economy. Average annual wages per full-time equivalent dependent employee are obtained by dividing the national-accounts-based total wage bill by the average number of employees in the total economy, which is then converted in full-time equivalent unit by applying the ratio of average usual weekly hours per full-time employee to that of all employees. [...] The data are available in Current prices in NCU, in 2025 constant prices and NCU, in 2025 USD PPPs for private consumption expenditure and 2025 constant prices. NCU: National currency units."

Dimensions in the data: every observation has measure `WG` (Wages), pay period `A` (annual), aggregation `MEAN`, sex `_Z` (not applicable) and observation status `A` (normal value). The series differ by `REF_AREA` (41 countries plus the `OECD` aggregate), `PRICE_BASE` (`Q` constant prices, `V` current prices) and `UNIT_MEASURE` (`USD_PPP` "US dollars, PPP converted", or the national currency). `BASE_PER` is 2025 for every constant-price observation except Iceland's 60, where it is empty (Iceland's 90 observations also have an empty unit multiplier; all others are 0, units).

## What the build does

`scripts/build.mjs` reads the code columns by name and pivots the three series into columns, one row per country and year, copying values unchanged. It drops the 36 observations of the `OECD` aggregate (USD PPP only, 1990-2025). It stops if a dimension other than country, price base and unit takes an unexpected value, an observation is duplicated, a value is not positive, a country has two national currencies, a base period is not 2025 (Iceland's empty base period is allowed), constant and current national-currency values differ in 2025, the ratio of constant national-currency to constant USD PPP values (the 2025 PPP rate) varies within a country (Türkiye before 2009 excepted: its constant-price lira series jumps 3.56 times from 2008 to 2009 while its PPP series is flat), or the list of USD PPP observations with no national-currency counterpart differs from the hand-checked list in the README (Türkiye 1990-1997, Israel 1990-1994, Estonia 1991-1994, Germany 1990, Chile, Latvia and Colombia 1995, Costa Rica 2024). In Türkiye 1998-2008 a national-currency value exists but the PPP value is the same 24,979.461 every year from 1990 to 2009.

## Terms of use

OECD's terms page (https://www.oecd.org/en/about/terms-conditions.html) returned HTTP 403 (a Cloudflare challenge) to a scripted request on 2026-11-29, so it is not archived. A fact check for the earlier DataHub dataset `oecd-personal-income-tax` (same date) read it in a browser: section 1 discusses CC BY 4.0 for written content, and section 3 gives separate data reuse terms permitting adaptation and commercial redistribution with attribution, subject to exceptions; it does not explicitly label tables CC BY 4.0. That reading reported no term forbidding automated download or redistribution; check the page in a browser.

## Licence

Package licence: Creative Commons Attribution 4.0 International (CC BY 4.0). Our understanding is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. CC BY 4.0 is our licensing choice for this package, not a quotation of an explicit licence designation for this source table. The OECD Data Explorer links to that page from its copyright notice ("OECD Terms & conditions"). The figures themselves (average wages) are facts. Credit: OECD, Average annual wages.
