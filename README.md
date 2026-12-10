Mean annual wages per full-time, full-year equivalent employee from OECD, 1990–2025, with varying country coverage. Includes constant 2025 PPP dollars and current or constant national currency. Use PPP values for country comparisons; these are means, not medians.

## Coverage and sources

Average annual wages per full-time and full-year equivalent dependent employee, in the total economy, by country and year, from OECD. Three measures: constant prices at constant 2025 US dollar purchasing power parities (the series for comparing countries), constant 2025 prices in national currency, and current prices in national currency. All 38 OECD member countries, 1990-2025 (start and end years vary), plus Bulgaria, Croatia and Romania in national currency only. One tidy table, values as OECD publishes them. Source: OECD. Package licence: CC BY 4.0; see Source and licence.

This is a snapshot of OECD's figures as retrieved on 29 November 2026; updated quarterly (see Upkeep).

## What stands out

Between 2000 and 2024, the real average wage fell in three of the 34 OECD countries with comparable figures for both years: Italy (-4.0%), Japan (-2.8%) and Greece (-0.6%). It nearly tripled in Lithuania (+191.4%) and Latvia (+182.8%), and rose 139.8% in Estonia. In the United States it rose 28.0%, from $66,815 to $85,546; in the United Kingdom 19.4%, from $55,158 to $65,842; in Germany 16.9%, from $64,046 to $74,854 (all in constant 2025 prices at 2025 US dollar PPPs).

2024 is used because PPP figures are available for 37 of the 38 OECD members; Chile's latest figure is 2023. Colombia has no 2000 figure. We also exclude Türkiye, whose 2000 PPP figure belongs to a flat 1990–2009 series inconsistent with its national-currency series before 2009, and Costa Rica, whose 2024 PPP figure repeats 2023 without a national-currency counterpart. This leaves 34 countries. For 2000–2025, 33 countries have both endpoint figures; only Japan (-3.3%), Italy (-2.9%) and Greece (-0.9%) fell.

## Data

### data/average-wages.csv

One row per country and year (41 countries, 1,382 rows). A cell is empty where OECD has no figure.

- `country_code`, `country`: ISO 3166-1 alpha-3 code and OECD's name.
- `year`: calendar year.
- `wage_usd_ppp_constant`: average annual wage per full-time equivalent dependent employee, in constant 2025 prices, converted at 2025 US dollar PPPs for private consumption (OECD unit `USD_PPP`, price base `Q`). Use this column to compare countries. 1,292 values; none for Bulgaria, Croatia or Romania.
- `wage_ncu_constant`: the same wage in constant 2025 prices, in national currency (price base `Q`). 1,343 values.
- `wage_ncu_current`: the same wage in current prices, in national currency (price base `V`). 1,360 values.
- `currency`: ISO 4217 code of the national currency in the two `ncu` columns. Euro area members are in euros for every year, including years before they adopted the euro.
- `base_year`: OECD's base period for the constant-price columns: 2025 for every country except Iceland, where OECD gives none (see caveats).
- `ppp_quality_flag`: publisher-assigned caution flag on the PPP value, not an OECD status (33 rows flagged; see caveats). `repeated_without_ncu` (19): repeated PPP value without a national-currency counterpart. `repeated_with_inconsistent_ncu` (11): Türkiye 1998-2008. `ppp_without_ncu` (3): Chile, Latvia and Colombia 1995. Empty means no identified anomaly of these types, not a guarantee of quality.

OECD's definition (from the dataflow description): "Average annual wages per full-time equivalent dependent employee are obtained by dividing the national-accounts-based total wage bill by the average number of employees in the total economy, which is then converted in full-time equivalent unit by applying the ratio of average usual weekly hours per full-time employee to that of all employees." OECD's methodology note (`archive/average-wages-method.pdf`) adds that the wage bill is national accounts "wages and salaries", covering all dependent employees, of all ages, in all sectors, with part-time workers counted at a full-time equivalent rate and part-year workers weighted by the share of the year they were employed.

Values are copied unchanged from OECD (OECD displays them rounded to whole units). Within each country, `wage_usd_ppp_constant` is `wage_ncu_constant` divided by a fixed 2025 PPP rate (the build checks this, except Türkiye before 2009), so growth rates are the same in either column; only the PPP column puts countries on one scale.

## Coverage and caveats

- **Do not rank countries in national currency.** The `ncu` columns are in different currencies; only `wage_usd_ppp_constant` is comparable across countries. Current-price national-currency figures include inflation, which is very high in some years for some countries (Türkiye's current-price wage rose 89% in 2024 alone).
- **Countries and years.** All 38 OECD members have the PPP series. It starts in 1990 for 24 countries and later for the rest (1991 Costa Rica, Estonia; 1994 Slovak Republic; 1995 the others). Its latest year is 2025 for 33 countries, 2024 for Colombia, Costa Rica, Iceland and Türkiye, and 2023 for Chile. Bulgaria, Croatia and Romania (not OECD members) have national-currency series only, to 2024. OECD's own OECD-average aggregate (36 observations) is left out so that every row is a country.
- **PPP values requiring caution.** The following observations either lack a national-currency counterpart or, for Türkiye in 1998–2008, are inconsistent with the national-currency series. Most repeat a nearby year's PPP value. These patterns do not establish how OECD produced the observations. Values are retained as published and flagged in `ppp_quality_flag`; exclude the flagged observations from growth comparisons. Hand-checked against the archive:

  | Country | Years | What OECD gives |
  |---|---|---|
  | Türkiye | 1990-2008 | the same value, 24,979.461, every year to 2009; national-currency series start in 1998, and the constant-price lira series jumps 3.6 times between 2008 and 2009, so it is not on the PPP series' basis before 2009 |
  | Israel | 1990-1994 | 42,689.876 each year, equal to the 1995 value |
  | Estonia | 1991-1994 | 10,671.301 each year |
  | Germany | 1990 | 56,518.095, equal to the 1991 value |
  | Costa Rica | 2024 | 44,430.678, equal to the 2023 value |
  | Chile, Latvia, Colombia | 1995 | a whole-number value (17,383; 11,340; 16,614) before the national-currency series begins; Colombia then has no PPP value for 1996-2004 |

- **Iceland's base year.** OECD leaves the base period blank for Iceland's constant-price series. Its 2024 constant-price value is 4.9% above its current-price value. Iceland's base year is unknown from the archive; `base_year` is therefore empty. A change of constant-price base alone would not change within-series growth rates.
- **Deflator.** The dataflow identifies the PPPs as those for private consumption expenditure. The price index used to construct the constant-price series is not named in the archived metadata or methodology note and is unknown.
- **Not median pay.** These are means from national accounts, so they include high earners and differ from survey medians and from the average wage used in OECD Taxing Wages.
- **Estimates and revisions.** These are national-accounts-based wage estimates. All archived observations carry OECD's "normal value" status; that status does not establish that they are final or unrevised. The snapshot preserves the figures retrieved on 29 November 2026.
- **Publisher calculations.** Wage values are copied unchanged from OECD. Growth rates in "What stands out" and `ppp_quality_flag` are publisher-derived. FACT.md contains the growth-rate calculation.

## Source and licence

Source: OECD, Average annual wages, retrieved from the OECD Data Explorer API, https://sdmx.oecd.org/public/rest/ (dataflow `OECD.ELS.SAE:DSD_EARNINGS@AV_AN_WAGE`, version 1.0, the only version listed). The same table can be browsed at https://data-explorer.oecd.org/. OECD's methodology note, "Comparable estimates of average wages per full-time equivalent employee", is archived from its link in the dataflow description. `archive/PROVENANCE.md` lists the requests and checksums.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0) is our licensing choice for this package, not a quotation of an explicit licence designation for this table. Our assessment is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. Please cite: OECD (2026), Average annual wages, https://sdmx.oecd.org/public/rest/ (accessed 2026-11-29). This dataset is a reformatting of OECD's table and is not an official OECD product.

## Upkeep

Living: a GitHub Actions workflow (`.github/workflows/update.yml`) re-fetches the source every quarter (13th to 18th of January, April, July and October) and rebuilds `data/`. Source endpoint: dataflow `OECD.ELS.SAE:DSD_EARNINGS@AV_AN_WAGE` on the OECD Data Explorer SDMX API (`https://sdmx.oecd.org/public/rest/`, no key). The fetch uses curl, waits 15 seconds between requests and retries when OECD answers 429 or 500. If the data changed, the workflow pushes a `refresh/<date>` branch and opens an issue rather than committing to main, because this README and the view descriptions quote dated figures: update them, fact-check any changed headline number, then merge. The build stops if the structure or the numbers stop making sense. To refresh by hand, run `node scripts/fetch.mjs` and `node scripts/build.mjs`.
