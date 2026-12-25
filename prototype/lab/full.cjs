// plays a whole month in the real page as fast as it goes; mode: leave | push
const { chromium } = require('playwright'); (async () => {
  const [,, who = 'ben', seed = 5, mode = 'leave', out = '/tmp/e'] = process.argv; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 600)));
  await p.goto('http://localhost:8123/index.html'); await p.evaluate(([s, w, mode]) => {
    window.asks = []; window.beats = 0; window.__m.start(+s, w, []); let k = 0; const st = Date.now();
    const tick = () => { const G = window.__m.G; if (!G) return setTimeout(tick, 20); G.speed = 400; if (document.querySelector('.end')) return; const m = document.querySelector('.modal .solid'); if (m) { window.asks.push('CARD ' + m.parentNode.innerText.replace(/\n+/g, ' / ').slice(0, 170)); m.click(); } else if (G.on || G.onA) { const h = document.querySelector('.ask'); const t = `d${Math.floor(G.w.t / 96) + 1} ${(G.w.t % 96) / 4} b${G.beat} ` + document.querySelector('.panel').innerText.replace(/\n+/g, ' / ').slice(0, 330); window.asks.push(t); k++; const o = [...document.querySelectorAll('.opt')]; if (mode === 'push' && o.length > 1) { const x = o.find(y => !y.classList.contains('lean')); x.click(); } else { const l = document.querySelector('.opt.lean'); l.click(); } } setTimeout(tick, 1); }; tick(); }, [seed, who, mode]);
  await p.waitForSelector('.end', { timeout: 100000 }); await p.waitForTimeout(500); const a = await p.evaluate(() => [window.asks, window.__m.G.beat]); console.log(a[0].join('\n')); console.log('asks', a[0].filter(x => x[0] === 'd').length, 'beats', a[1]);
  await p.setViewportSize({ width: 390, height: 3300 }); await p.waitForTimeout(300); await p.screenshot({ path: out + '.png' }); await b.close();
})();
