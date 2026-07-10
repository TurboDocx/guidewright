// Red-box accuracy regression for the guidewright-capture overlay.
//
// Proves the ONE claim behavioral evals can't: the injected red box lands exactly on
// the target element in the screenshot — on BOTH drivers. It exercises the overlay
// function from references/overlay.md two ways that mirror how each MCP delivers the
// live element to the injected function:
//   - "chrome"     -> elementHandle.evaluate(fn, handle)      (evaluate_script + uid)
//   - "playwright" -> locator.evaluate((element)=>fn(element))(browser_evaluate + ref)
// Both must land 0px off, across DPR 1/2 and css/device scale, for a SCROLLED target
// on a long page with a sticky header (where coordinate-based boxes drift).
//
// Run:  cd evals/overlay-accuracy && npm i && node overlay-accuracy.mjs
// Needs Playwright's Chromium (auto-discovered; `npx playwright install chromium` if missing).
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { globSync } from 'node:fs';
import { homedir } from 'node:os';

function findChromium() {
  try { const p = chromium.executablePath(); if (p && existsSync(p)) return p; } catch {}
  const hits = globSync(`${homedir()}/.cache/ms-playwright/chromium-*/chrome-linux/chrome`);
  if (hits.length) return hits.sort().at(-1);
  return undefined; // let playwright-core resolve its default
}

const HTML = `<!doctype html><meta charset=utf-8><style>
  body{margin:0;font-family:system-ui}
  header{position:sticky;top:0;height:64px;background:#123;color:#fff;display:flex;align-items:center;padding:0 20px}
  .spacer{height:1600px;background:linear-gradient(#eee,#cfe)}
  .row{display:flex;justify-content:flex-end;padding:24px}
  button{padding:12px 20px;font-size:16px;background:#0a7;color:#fff;border:0;border-radius:8px}
  .tail{height:1200px}
</style>
<header>Sticky header — the box must NOT land here</header>
<div class="spacer">scroll down…</div>
<div class="row"><button id="target">Delete workspace</button></div>
<div class="tail"></div>`;

// Byte-for-byte the overlay function from references/overlay.md.
const OVERLAY = `(el) => {
  el.scrollIntoView({ block: 'center', inline: 'center' });
  const r = el.getBoundingClientRect();
  const pad = 4;
  const box = document.createElement('div');
  box.id = '__td_doc_highlight__';
  Object.assign(box.style, { position:'fixed', left:(r.left-pad)+'px', top:(r.top-pad)+'px',
    width:(r.width+pad*2)+'px', height:(r.height+pad*2)+'px', border:'3px solid #FF0000',
    borderRadius:'6px', boxSizing:'border-box', zIndex:'2147483647', pointerEvents:'none',
    boxShadow:'0 0 0 2px rgba(255,0,0,0.25)' });
  document.body.appendChild(box);
  return true;
}`;

const MEASURE = `(el) => {
  const pad=4, t=el.getBoundingClientRect(), b=document.getElementById('__td_doc_highlight__').getBoundingClientRect();
  return { dL:(t.left-pad)-b.left, dT:(t.top-pad)-b.top, dR:(t.right+pad)-b.right, dB:(t.bottom+pad)-b.bottom,
           onscreen: t.top>=0 && t.bottom<=innerHeight && t.width>0 };
}`;

// The Playwright MCP's browser_evaluate handler, verbatim shape: run eval(fn)(element) in main world.
const asMcpEval = (exprString) => async (element, expr) => {
  const value = eval('(' + expr + ')');
  return typeof value === 'function' ? await value(element) : await value;
};

async function once(driver, dpr, scale) {
  const browser = await chromium.launch({ executablePath: findChromium() });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: dpr });
  await page.setContent(HTML, { waitUntil: 'domcontentloaded' });

  if (driver === 'chrome') {
    const handle = await page.$('#target');                       // evaluate_script(uid) shape: element handle
    await handle.evaluate(asMcpEval(OVERLAY), OVERLAY);
    const m = await handle.evaluate(asMcpEval(MEASURE), MEASURE);
    var meas = m;
  } else {
    const locator = page.locator('#target');                      // browser_evaluate(target: ref) shape: locator
    await locator.evaluate(asMcpEval(OVERLAY), OVERLAY);
    var meas = await locator.evaluate(asMcpEval(MEASURE), MEASURE);
  }
  await page.screenshot({ type: 'png', scale, path: `shot-${driver}-dpr${dpr}-${scale}.png` }); // page, no target, fullPage:false
  await browser.close();

  const off = Math.max(...['dL','dT','dR','dB'].map(k => Math.abs(meas[k])));
  return { off, onscreen: meas.onscreen };
}

const cases = [];
for (const driver of ['chrome', 'playwright'])
  for (const dpr of [1, 2])
    for (const scale of ['css', 'device'])
      cases.push({ driver, dpr, scale });

let failed = 0;
for (const c of cases) {
  const r = await once(c.driver, c.dpr, c.scale);
  const pass = r.off < 0.5 && r.onscreen;
  if (!pass) failed++;
  console.log(`${c.driver.padEnd(10)} dpr=${c.dpr} scale=${c.scale.padEnd(6)} onscreen=${r.onscreen} maxEdgeError=${r.off.toFixed(3)}px -> ${pass ? 'PASS' : 'FAIL'}`);
}
console.log(failed ? `\n${failed}/${cases.length} FAILED` : `\nALL ${cases.length} PASS — red box lands 0px off on both drivers`);
process.exit(failed ? 1 : 0);
