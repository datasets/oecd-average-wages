# Fact check: oecd-average-wages

Claims (README "What stands out"): on `wage_usd_ppp_constant` (constant 2025 prices, 2025 USD PPPs), between 2000 and 2024 the real average wage fell in three of the 34 OECD countries with comparable figures for both years: Italy -4.0%, Japan -2.8%, Greece -0.6%. Highest: Lithuania +191.4%, Latvia +182.8%, Estonia +139.8%. United States +28.0% ($66,815 to $85,546), United Kingdom +19.4% ($55,158 to $65,842), Germany +16.9% ($64,046 to $74,854). The 34 are the 38 OECD members less Chile (no 2024), Colombia (no 2000), Türkiye and Costa Rica (endpoint PPP values excluded because of the anomalies documented in the README table). On 2025 figures, 33 countries (Iceland also missing); the same three fell: Japan -3.3%, Italy -2.9%, Greece -0.9%.

Also in README: 1,382 rows, 41 countries; base year 2025 (empty for Iceland).

Recompute (run from a fresh shell in the dataset root; reads only the local CSV, no network):

```sh
node -e '
const fs=require("fs");const L=fs.readFileSync("data/average-wages.csv","utf8").trim().split("\n");const h=L[0].split(",");const R=L.slice(1).map(l=>Object.fromEntries(l.split(",").map((v,i)=>[h[i],v])));
const OECD=["AUS","AUT","BEL","CAN","CHL","COL","CRI","CZE","DNK","EST","FIN","FRA","DEU","GRC","HUN","ISL","IRL","ISR","ITA","JPN","KOR","LVA","LTU","LUX","MEX","NLD","NZL","NOR","POL","PRT","SVK","SVN","ESP","SWE","CHE","TUR","GBR","USA"];
const EXCL=["TUR","CRI"];const v=(c,y)=>{const r=R.find(r=>r.country_code==c&&r.year==y);return r&&r.wage_usd_ppp_constant!==""?+r.wage_usd_ppp_constant:null};
const out={};for(const Y of ["2024","2025"]){const g=OECD.filter(c=>!EXCL.includes(c)&&v(c,"2000")&&v(c,Y)).map(c=>[c,+((v(c,Y)/v(c,"2000")-1)*100).toFixed(1)]).sort((a,b)=>a[1]-b[1]);const G=Object.fromEntries(g);out[Y]={n:g.length,missing:OECD.filter(c=>!EXCL.includes(c)&&!(v(c,"2000")&&v(c,Y))),lowest3:g.slice(0,3),highest3:g.slice(-3),fell:g.filter(x=>x[1]<0).map(x=>x[0]),USA:G.USA,GBR:G.GBR,DEU:G.DEU};}
out.levels_2000_2024_2025=Object.fromEntries(["USA","GBR","DEU","ITA","JPN","LTU"].map(c=>[c,[Math.round(v(c,"2000")),Math.round(v(c,"2024")),Math.round(v(c,"2025"))]]));
out.rows=R.length;out.countries=new Set(R.map(r=>r.country_code)).size;out.base=[...new Set(R.map(r=>r.base_year))];
console.log(JSON.stringify(out))
'
```

Output (run 2026-11-29):

```
{"2024":{"n":34,"missing":["CHL","COL"],"lowest3":[["ITA",-4],["JPN",-2.8],["GRC",-0.6]],"highest3":[["EST",139.8],["LVA",182.8],["LTU",191.4]],"fell":["ITA","JPN","GRC"],"USA":28,"GBR":19.4,"DEU":16.9},"2025":{"n":33,"missing":["CHL","COL","ISL"],"lowest3":[["JPN",-3.3],["ITA",-2.9],["GRC",-0.9]],"highest3":[["EST",143.2],["LVA",192.2],["LTU",208.6]],"fell":["JPN","ITA","GRC"],"USA":30.2,"GBR":20.2,"DEU":19.1},"levels_2000_2024_2025":{"USA":[66815,85546,86977],"GBR":[55158,65842,66299],"DEU":[64046,74854,76285],"ITA":[55459,53243,53864],"JPN":[51891,50421,50183],"LTU":[18828,54865,58112]},"rows":1382,"countries":41,"base":["2025",""]}
```

Things to check:

- Against the archive: `archive/av-an-wage.csv`, rows `UNIT_MEASURE=USD_PPP`, `PRICE_BASE=Q`, `TIME_PERIOD=2000` and `2024`. Growth rates are rounded to one decimal; dollar levels to whole dollars.
- Growth is the same in `wage_ncu_constant` (the PPP column is the constant national-currency column divided by a fixed PPP rate), so it can also be checked on that column, except for Türkiye.
- The exclusions: Türkiye's PPP value is 24,979.461 in every year 1990–2009; its 2000 national-currency values exist, but the pre-2009 constant national-currency series is inconsistent with the flat PPP series. Including Türkiye would show +129.3%. Costa Rica's 2024 PPP value equals 2023 and has no national-currency counterpart; including it would show +64.9%. Neither changes the three lowest or three highest growth rates. Chile (latest 2023) and Colombia (no 2000) have no endpoint pair. The archive does not explain how the repeated observations were produced.
- "Fell in three": all other 31 countries in the set have positive growth; the smallest rise is Mexico (+1.0%).
- Iceland's constant-price base period is blank in OECD's data; its growth rate does not depend on the base.
- Licence: CC BY 4.0 is our licensing choice based on OECD's data terms (https://www.oecd.org/en/about/terms-conditions.html, section 3); it returned 403 to scripts, so check it in a browser.

Second recompute (flag counts and the excluded countries' growth; run from the dataset root, local CSV only):

```sh
node -e '
const fs=require("fs");const L=fs.readFileSync("data/average-wages.csv","utf8").trim().split("\n");const h=L[0].split(",");const R=L.slice(1).map(l=>Object.fromEntries(l.split(",").map((v,i)=>[h[i],v])));
const f={};for(const r of R)if(r.ppp_quality_flag)f[r.ppp_quality_flag]=(f[r.ppp_quality_flag]||0)+1;
const v=(c,y)=>{const r=R.find(r=>r.country_code==c&&r.year==y);return r&&r.wage_usd_ppp_constant!==""?+r.wage_usd_ppp_constant:null};
const g=c=>+((v(c,"2024")/v(c,"2000")-1)*100).toFixed(1);
const pairs=[...new Set(R.map(r=>r.country_code))].filter(c=>v(c,"2000")&&v(c,"2024"));
console.log(JSON.stringify({flags:f,flagged:Object.values(f).reduce((a,b)=>a+b,0),TUR:g("TUR"),CRI:g("CRI"),pairs:pairs.length}))
'
```

Output (run 2026-11-29):

```
{"flags":{"ppp_without_ncu":3,"repeated_without_ncu":19,"repeated_with_inconsistent_ncu":11},"flagged":33,"TUR":129.3,"CRI":64.9,"pairs":36}
```
