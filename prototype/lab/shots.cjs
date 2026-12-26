// plays fast and stops for a picture whenever a kind of moment turns up for the first time
// node lab/shots.cjs out W H who seed pushProb seconds
const { chromium } = require('playwright'); (async () => {
  const [,, out = '/tmp/v', W = 390, H = 844, who = 'nadia', seed = 5, push = .4, secs = 50, only = ''] = process.argv; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 700))); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await p.goto('http://localhost:8123/index.html'); await p.evaluate(([s, w]) => window.__m.start(+s, w, []), [seed, who]); await p.waitForTimeout(600);
  await p.evaluate(([push, only]) => {
    const seen = {}, st = window.__s = { stop: null, log: [], asks: 0, sceneAsks: 0, fulls: 0, scenes: 0 }, $ = s => document.querySelector(s); let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; let lastSc = null;
    const kinds = () => { const G = window.__m.G; if (!G) return null; const c = G.sc, k = []; if ($('.dream')) k.push('dream'); if ($('.morning')) k.push('morning'); if (c && c !== lastSc) { lastSc = c; st.scenes++; } if (c?.full && !c.cnt) { c.cnt = 1; st.fulls++; }
      if (c?.full && c.lines.length > 2) { const s = c.s, a = $('.ask') ? ' ask' : ''; k.push(s.skin ? 'skin' + a : s.pose === 'bed' ? 'bed' + a : (s.at.startsWith('h:') ? 'home' : s.at) + a); if (s.heat > .6 && s.pose !== 'bed') k.push('hot' + a); if (s.tense > .5) k.push('tense'); if (s.pose === 'dance') k.push('dance'); }
      else if (!c && $('.bedwrap')) k.push('alone in bed'); else if (!c && $('.ask')) k.push('ask'); if (G.me.at === 'club') k.push('club'); if (G.me.at === 'shop') k.push('shop'); if (G.me.at === 'boathouse') k.push('boathouse'); if ($('.tick') && c) k.push('ticker'); return k; };
    window.__go = () => { st.stop = null; const G = window.__m.G; G.speed = 60; if (G.skip && !G.on && !G.onA) { const f = G.skip; clearTimeout(G.timer); f(); } };
    setInterval(() => { const G = window.__m.G; if (!G || st.stop) return; G.speed = 60; for (const k of kinds() || []) if (!seen[k] && (!only || only.split(',').some(o => k.includes(o)))) { seen[k] = 1; st.stop = k; G.speed = .02; return; }
      const m = $('.modal .solid'); if (m) return m.click(); const a = [...document.querySelectorAll('.panel .opt')]; if (a.length && (G.on || G.onA)) { if (G.sc) st.sceneAsks++; st.asks++; (rnd() < push ? a[Math.floor(rnd() * a.length)] : a.find(x => x.classList.contains('lean')) || a[0]).click(); } }, 12);
  }, [+push, only]);
  const t0 = Date.now(); let n = 0; while (Date.now() - t0 < secs * 1000) { const s = await p.evaluate(() => window.__s.stop); if (s) { await p.waitForTimeout(1300); const f = `${out}-${s.replace(/ /g, '_')}.png`; await p.screenshot({ path: f }); console.log(s, f); n++; await p.evaluate(() => window.__go()); } await p.waitForTimeout(40); if (await p.$('.end')) break; }
  console.log(JSON.stringify(await p.evaluate(() => ({ ...window.__s, min: Math.round((window.__m.G?.ms || 0) / 6000) / 10, day: window.__m.G && Math.floor(window.__m.G.w.t / 96), log: undefined })))); if (await p.$('.end')) { await p.screenshot({ path: out + '-end.png', fullPage: false }); } await b.close();
})();
