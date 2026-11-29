Average annual wages per full-time and full-year equivalent dependent employee, in the total economy, by country and year, from OECD. Three measures: constant prices at constant 2025 US dollar purchasing power parities (the series for comparing countries), constant 2025 prices in national currency, and current prices in national currency. All 38 OECD member countries, 1990-2025 (start and end years vary), plus Bulgaria, Croatia and Romania in national currency only. One tidy table, values as OECD publishes them. Source: OECD. Package licence: CC BY 4.0; see Source and licence.

This is a frozen snapshot of OECD's figures as retrieved on 29 November 2026. OECD's API has returned server errors to GitHub's automated runners before, so there is no scheduled refresh; `scripts/fetch.mjs` and `scripts/build.mjs` rebuild it by hand from the current OECD data.

## What stands out

Between 2000 and 2024, the real average wage fell in three of the 34 OECD countries with comparable figures for both years: Italy (-4.0%), Japan (-2.8%) and Greece (-0.6%). It nearly tripled in Lithuania (+191.4%) and Latvia (+182.8%), and rose 139.8% in Estonia. In the United States it rose 28.0%, from $66,815 to $85,546; in the United Kingdom 19.4%, from $55,158 to $65,842; in Germany 16.9%, from $64,046 to $74,854 (all in constant 2025 prices at 2025 US dollar PPPs).

2024 is used because it is the latest year for 37 of the 38 members (Chile's latest is 2023). The 34 leave out Chile (no 2024 figure), Colombia (no 2000 figure), and Türkiye and Costa Rica, whose 2000 or 2024 PPP figure is a repeated value with no national-currency counterpart (see Coverage and caveats). On 2025 figures (33 countries; Iceland also has none) the same three countries fell: Japan -3.3%, Italy -2.9%, Greece -0.9%.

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

OECD's definition (from the dataflow description): "Average annual wages per full-time equivalent dependent employee are obtained by dividing the national-accounts-based total wage bill by the average number of employees in the total economy, which is then converted in full-time equivalent unit by applying the ratio of average usual weekly hours per full-time employee to that of all employees." OECD's methodology note (`archive/average-wages-method.pdf`) adds that the wage bill is national accounts "wages and salaries", covering all dependent employees, of all ages, in all sectors, with part-time workers counted at a full-time equivalent rate and part-year workers weighted by the share of the year they were employed.

Values are copied unchanged from OECD (OECD displays them rounded to whole units). Within each country, `wage_usd_ppp_constant` is `wage_ncu_constant` divided by a fixed 2025 PPP rate (the build checks this, except Türkiye before 2009), so growth rates are the same in either column; only the PPP column puts countries on one scale.

## Coverage and caveats

- **Do not rank countries in national currency.** The `ncu` columns are in different currencies; only `wage_usd_ppp_constant` is comparable across countries. Current-price national-currency figures include inflation, which is very high in some years for some countries (Türkiye's current-price wage rose 89% in 2024 alone).
- **Countries and years.** All 38 OECD members have the PPP series. It starts in 1990 for 24 countries and later for the rest (1991 Costa Rica, Estonia; 1994 Slovak Republic; 1995 the others). Its latest year is 2025 for 33 countries, 2024 for Colombia, Costa Rica, Iceland and Türkiye, and 2023 for Chile. Bulgaria, Croatia and Romania (not OECD members) have national-currency series only, to 2024. OECD's own OECD-average aggregate (36 observations) is left out so that every row is a country.
- **PPP values without a national-currency figure.** In these years OECD gives a PPP value but no national-currency value, and most are a single value repeated across years, which looks like a fill rather than a measurement. Kept as published; avoid them for growth comparisons. Hand-checked against the archive:

  | Country | Years | What OECD gives |
  |---|---|---|
  | Türkiye | 1990-2008 | the same value, 24,979.461, every year to 2009; national-currency series start in 1998, and the constant-price lira series jumps 3.6 times between 2008 and 2009, so it is not on the PPP series' basis before 2009 |
  | Israel | 1990-1994 | 42,689.876 each year, equal to the 1995 value |
  | Estonia | 1991-1994 | 10,671.301 each year |
  | Germany | 1990 | 56,518.095, equal to the 1991 value |
  | Costa Rica | 2024 | 44,430.678, equal to the 2023 value |
  | Chile, Latvia, Colombia | 1995 | a whole-number value (17,383; 11,340; 16,614) before the national-currency series begins; Colombia then has no PPP value for 1996-2004 |

- **Iceland's base year.** OECD gives no base period for Iceland's constant-price series, and its 2024 constant-price value is 4.9% above its 2024 current-price value, so the base is not 2024; it is probably 2025, like the others, but OECD does not say. Growth rates are not affected.
- **Deflator.** The dataflow says the PPPs are for private consumption expenditure; it does not name the price index used for constant prices.
- **Not median pay.** These are means from national accounts, so they include high earners and differ from survey medians and from the average wage used in OECD Taxing Wages.
- **Revisions.** All observations carry OECD's "normal value" status. OECD revises these figures; the snapshot holds them as retrieved on 29 November 2026.
- **No arithmetic.** The growth rates in "What stands out" are computed for this README from the CSV (the command is in the repository's fact-check file); nothing in the CSV is derived by us.

## Source and licence

Source: OECD, Average annual wages, retrieved from the OECD Data Explorer API, https://sdmx.oecd.org/public/rest/ (dataflow `OECD.ELS.SAE:DSD_EARNINGS@AV_AN_WAGE`, version 1.0, the only version listed). The same table can be browsed at https://data-explorer.oecd.org/. OECD's methodology note, "Comparable estimates of average wages per full-time equivalent employee", is archived from its link in the dataflow description. `archive/PROVENANCE.md` lists the requests and checksums.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0) is our licensing choice for this package, not a quotation of an explicit licence designation for this table. Our assessment is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. Please cite: OECD (2026), Average annual wages, https://sdmx.oecd.org/public/rest/ (accessed 2026-11-29). This dataset is a reformatting of OECD's table and is not an official OECD product.
