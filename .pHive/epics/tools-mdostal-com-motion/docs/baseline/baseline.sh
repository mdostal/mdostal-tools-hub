#!/usr/bin/env bash
# Baseline for tools.mdostal.com: screenshots + Lighthouse. Runs on dragon only, writes only under /pantheon.
set -u
. ~/.nvm/nvm.sh >/dev/null; nvm use 24 >/dev/null
export TMPDIR=/pantheon/scratch/tmp; mkdir -p "$TMPDIR"
OUT=/pantheon/scratch/tools-mdostal-baseline; mkdir -p "$OUT/lh" "$OUT/shots"
cd "$OUT"
export CHROME_PATH=/usr/bin/chromium
BASE=https://tools.mdostal.com
ROUTES="/ /does-not-exist-baseline/ /allergy-locator/ /auriga/ /coin-finder/ /framework/ /gigradar/ /heimdall/ /mapstack/ /minerva/ /mnemosyne/ /portunus/ /rolodex/ /study-tracker/"
: > status.txt
for r in $ROUTES; do curl -s -o /dev/null -w "$r %{http_code} %{url_effective}\n" -L "$BASE$r" >> status.txt; done
# screenshots + motion inventory for native routes
[ -d node_modules/playwright-core ] || npm i --silent --no-audit --no-fund playwright-core@1.57.0 >/dev/null 2>&1
cat > shots.mjs <<'EOF'
import { chromium } from 'playwright-core';
const base = 'https://tools.mdostal.com';
const routes = [['home','/'],['notfound','/does-not-exist-baseline/']];
const b = await chromium.launch({ executablePath: '/usr/bin/chromium' });
const inv = {};
for (const [name, r] of routes) for (const [vp, w, h] of [['desktop',1440,900],['phone',400,860]]) for (const rm of ['no-preference','reduce']) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: rm, colorScheme: 'dark' });
  const p = await ctx.newPage();
  await p.goto(base + r, { waitUntil: 'networkidle' });
  await p.screenshot({ path: `shots/${name}-${vp}-${rm}.png`, fullPage: true });
  if (vp === 'desktop' && rm === 'no-preference') {
    inv[name] = await p.evaluate(() => {
      const anims = document.getAnimations().map(a => ({ name: a.animationName || a.transitionProperty || a.constructor.name, target: a.effect?.target?.tagName }));
      const trans = [...document.querySelectorAll('*')].map(e => getComputedStyle(e)).filter(s => s.transitionDuration !== '0s').map(s => `${s.transitionProperty} ${s.transitionDuration} ${s.transitionTimingFunction}`);
      const tally = {}; for (const t of trans) tally[t] = (tally[t]||0)+1;
      const scripts = [...document.scripts].map(s => s.src).filter(Boolean);
      const rmRules = [...document.styleSheets].flatMap(ss => { try { return [...ss.cssRules].filter(r => r.media && /prefers-reduced-motion/.test(r.media.mediaText)).map(r => r.cssText.slice(0,200)); } catch { return []; } });
      return { anims, transitions: tally, scripts, reducedMotionRules: rmRules, viewTransition: 'startViewTransition' in document };
    });
  }
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(inv, null, 1));
EOF
node shots.mjs > motion-inventory.json 2> shots.err
# Lighthouse
LH="npx --yes lighthouse@12.8.2"
run_lh() { # route formfactor runidx
  local r=$1 ff=$2 i=$3 slug; slug=$(echo "$r" | tr '/' '_'); [ "$slug" = "_" ] && slug=_home
  local flags="--quiet --chrome-flags=--headless=new --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=lh/${slug}-${ff}-${i}.json"
  [ "$ff" = desktop ] && flags="$flags --preset=desktop"
  $LH "$BASE$r" $flags >/dev/null 2>>lh/errors.log
}
for ff in mobile desktop; do for i in 1 2 3; do run_lh / $ff $i; run_lh /does-not-exist-baseline/ $ff $i; done; done
for r in /allergy-locator/ /auriga/ /coin-finder/ /framework/ /gigradar/ /heimdall/ /mapstack/ /minerva/ /mnemosyne/ /portunus/ /rolodex/ /study-tracker/; do for ff in mobile desktop; do run_lh $r $ff 1; done; done
# summarise
node -e '
const fs=require("fs");const d="lh";const rows={};
for(const f of fs.readdirSync(d).filter(f=>f.endsWith(".json"))){const j=JSON.parse(fs.readFileSync(d+"/"+f));const m=f.match(/^(.*)-(mobile|desktop)-(\d)\.json$/);const k=m[1]+" "+m[2];const a=j.audits;
const js=(a["network-requests"]?.details?.items||[]).filter(x=>x.resourceType==="Script").reduce((s,x)=>s+(x.transferSize||0),0);
(rows[k]=rows[k]||[]).push({perf:Math.round(j.categories.performance.score*100),a11y:Math.round(j.categories.accessibility.score*100),lcp:a["largest-contentful-paint"].numericValue,cls:a["cumulative-layout-shift"].numericValue,tbt:a["total-blocking-time"].numericValue,fcp:a["first-contentful-paint"].numericValue,js,total:a["total-byte-weight"].numericValue,lcpEl:a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet||""});}
const med=(xs,k)=>{const v=xs.map(x=>x[k]).sort((a,b)=>a-b);return v[Math.floor(v.length/2)]};
for(const k of Object.keys(rows).sort()){const xs=rows[k];console.log([k,xs.length,med(xs,"perf"),med(xs,"a11y"),Math.round(med(xs,"lcp")),med(xs,"cls").toFixed(3),Math.round(med(xs,"tbt")),Math.round(med(xs,"fcp")),Math.round(med(xs,"js")/1024)+"KB",Math.round(med(xs,"total")/1024)+"KB",xs[0].lcpEl.slice(0,90)].join(" | "))}
' > summary.txt
du -sh "$OUT"; echo DONE
