// drives the real page: screenshots of the start, some beats, a decision, tabs, the end
const { chromium } = require('playwright'); (async () => {
  const [,, out = '/tmp/p', W = 390, H = 844, who = 'ben', seed = 5] = process.argv; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 500))); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await p.goto('http://localhost:8123/index.html'); await p.waitForTimeout(900); await p.screenshot({ path: out + '0.png' });
  await p.evaluate(([s, w]) => window.__m.start(+s, w, []), [seed, who]); await p.waitForTimeout(700); await p.screenshot({ path: out + '1.png' });
  let n = 2, asks = 0; for (let i = 0; i < 90 && asks < 3; i++) { await p.waitForTimeout(400); const has = await p.$('.ask'); if (has) { await p.waitForTimeout(500); await p.screenshot({ path: out + (n++) + '.png' }); asks++; if (asks < 3) await p.click('.opt >> nth=' + (asks % 2 ? 1 : 0)); await p.waitForTimeout(900); if (asks < 3) await p.screenshot({ path: out + (n++) + '.png' }); } else await p.evaluate(() => { const m = document.querySelector('.modal .solid'); if (m) m.click(); }); }
  for (const t of ['head', 'people', 'town']) { await p.click(`nav [data-tab=${t}]`); await p.waitForTimeout(400); await p.screenshot({ path: out + t + '.png' }); }
  await b.close();
})();
