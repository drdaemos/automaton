// The playable layer. It reads the simulation and shows it. The only thing it
// ever sends back is "push this option" or "answer yes / no".
import { MOVES } from './moves.js';
import { makeWorld, run, simulate, dayOf, hourOf, dowOf, feltAll, felt, identities, rank, comply, brake, homeOf, lust, drunk, isBed, TPD, alignment } from './engine.js';
import { PEOPLE, BELIEFS, IDENTITIES, PROJECTS, PLACES, SOLO, SOCIAL } from './content.js';
import { head, mood, halo, portrait, bedView, COLS, ORDER } from './faces.js';
import { scene, town, TOWN_AT, HOME_AT } from './scenes.js';
import { label, offer, whyText, whyOne, tell, inside, clock, DOW, changeLine, relWords, memLine, keyName, placeName, newsLine, fill, pron, DONE, lessonLine, shortLine, tellMove, tellEnd, tellClue, whereLine, insideMove, sceneShort, dreamLine, afterLine, resetUsed } from './text.js';
import { oneMonth, summary, grew, firstSplit } from './summary.js';

const $ = (s, e = document) => e.querySelector(s), app = $('#app'), SAVE = 'merrow4';
const cap = s => s[0].toUpperCase() + s.slice(1), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CNAME = ['Dopamine', 'Endorphins', 'Noradrenaline', 'GABA', 'Serotonin', 'Oxytocin'], CQ = ['What matters right now?', 'How good does this feel?', 'How alert do I need to be?', 'Can I let go?', 'Am I doing OK, can I wait?', 'Who do I feel close to?'];
const store = { get() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } }, set(v) { try { localStorage.setItem(SAVE, JSON.stringify(v)); } catch { /* private mode */ } }, del() { try { localStorage.removeItem(SAVE); } catch { /* same */ } } };
let G = null, worker = null;

// ================================================================= choosing
const FIRST = ['nadia', 'jonas', 'priya', 'ben', 'elias', 'iris', 'vera', 'tom', 'oskar', 'sofia', 'marcus', 'kit', 'lena', 'dev', 'june', 'ruth'];
const POSTER = { nadia: '#d8553f', ben: '#e2b13c', elias: '#2c6d86', iris: '#d98a4f', tom: '#c9b28b', sofia: '#2f7a5c', marcus: '#8f4e31', kit: '#e9b7a9', lena: '#7a2f3d', dev: '#2c6d72', june: '#9fb9bf', ruth: '#45866c', vera: '#c98f8a', jonas: '#3f8f7a', priya: '#c9b48a', oskar: '#4d7384' };
function choose(seed) {
  stop(); seed = seed || 1 + Math.floor(Math.random() * 9999); const s = store.get();
  app.innerHTML = `<div class="choose"><div class="sky">${town(19.6)}</div><div class="intro"><h1>Merrow</h1><p>You are the voice in the back of someone’s head for 28 days.</p><p class="dim">They live by themselves: they get tired, thirsty, lonely, hopeful. You can push them. Whether they listen, and what they learn from it, is up to them.</p><p class="dim">For adults: sex, drink, drugs and bad decisions. Sex is described in plain words and never shown.</p>${s ? `<button class="solid" id="resume" style="margin-top:18px">Go back to ${PEOPLE.find(p => p.id === s.who).name}, day ${s.day + 1}</button>` : ''}</div>
  <div class="rail" tabindex="0" aria-label="People you can be">${FIRST.map(id => { const p = PEOPLE.find(x => x.id === id); return `<div class="who"><div class="pic" style="background:${POSTER[id]}"><svg viewBox="0 10 200 230">${head(id, mood(p.base.map(x => x * 1.6 + .12), { sleep: .3 }, { gx: .3 }))}</svg></div><div class="txt"><h2>${p.name}, ${p.age}</h2><small>${p.job.title}</small><p>${p.line}</p><button class="go" data-who="${id}">Be ${p.name}</button></div></div>`; }).join('')}</div>
  <div class="foot dim"><p>Nothing here is scripted. Sixteen people run on the same few rules, with six brain chemicals each. The same town plays out differently every time you step in.</p><p><button id="reseed">Town ${seed}. Try another town</button></p></div></div>`;
  app.onclick = e => { const w = e.target.closest('[data-who]'); if (w) return start(seed, w.dataset.who, []); if (e.target.id === 'reseed') return choose(1 + Math.floor(Math.random() * 9999)); if (e.target.id === 'resume') return start(s.seed, s.who, s.log, s); };
}

// ================================================================= running
// the same month without the player, on a worker of its own; anything it was still busy with is dropped
function twin(days) {
  worker?.terminate(); worker = null;
  try { worker = new Worker(new URL('./twin.js', import.meta.url), { type: 'module' }); worker.onmessage = onTwin; worker.onerror = () => { worker = null; if (G?.waitTwin) { G.waitTwin = false; ending(); } if (G?.many) runMany(G.who); }; worker.postMessage({ job: 'twin', seed: G.seed, days }); } catch { /* the ending computes it itself */ }
}
function start(seed, who, log, saved) {
  stop(); resetUsed(); app.innerHTML = `<p id="boot">${log.length ? 'Remembering where you were…' : 'Waking the town…'}</p>`;
  setTimeout(() => {
    const w = makeWorld(seed, { days: 28 }); G = { seed, who, w, me: w.by[who], log: [], idx: 0, gen: null, speed: saved?.speed || 1, beat: 0, lastAsk: -9, eve: -1, pushes: log.length, seenAt: {}, diary: [], xray: false, twin: null, queue: null, timer: 0, tab: null, shown: null, startB: null };
    G.gen = run(w, who); G.startB = Object.fromEntries(Object.entries(G.me.b).map(([k, v]) => [k, v.s])); G.start0 = feltAll(G.me);
    twin(28);
    layout(); let ev = G.gen.next();
    if (saved) { // replay every choice up to the saved morning
      const map = new Map(log.map(x => [x.i, x.c])); G.log = log.slice(); G.speed = saved.speed || 1;
      const more = saved.days > 28;
      while (!ev.done) { const e = ev.value; if (e.type === 'wake' && w.t >= saved.t) break; if (e.type === 'end') { if (!more || w.days >= saved.days) break; ev = G.gen.next(saved.days - w.days); continue; } let c = null; if (e.type === 'decide' || e.type === 'answer') { c = map.get(G.idx) || null; G.idx++; } else note(e); ev = G.gen.next(c); }
    }
    if (saved) handle(ev); else intro(() => handle(ev));
  }, 30);
}
function intro(go) {
  const p = G.me, f = feltAll(p), I = [.32, .34, .08, .3, .34, .3], order = [3, 5, 4, 0, 1, 2].map(c => [c === 2 ? f[c] - I[c] : I[c] - f[c], c]).sort((a, b) => b[0] - a[0])[0][1], bs = Object.entries(p.b).filter(x => !BELIEFS[x[0]].fact).sort((a, b) => b[1].s - a[1].s).slice(0, 3);
  const need = ['Most days feel a little grey. Dopamine is low.', 'Things rarely feel as good as they should. Endorphins are low.', 'Always slightly on edge. Noradrenaline runs high.', 'Can’t let go. GABA is low, and anything that brings it up will be hard to forget.', 'Never quite feels good enough. Serotonin is low.', 'Surrounded by people, close to few. Oxytocin is low.'][order];
  paint(); modal(`${p.d.job.title}, ${p.d.age}`, p.d.name, '', [['Begin', go]], `<div class="face0" style="background:${POSTER[p.id]}"><svg viewBox="-30 -26 260 200"><g transform="translate(100 94)">${halo(f, 100)}</g>${head(p.id, nv(p))}</svg></div><div class="chg"><small>Says</small><b>${bs.map(x => `“${BELIEFS[x[0]].t}.”`).join(' ')}</b></div><div class="chg"><small>Wants</small><b>To ${PROJECTS[p.proj.id].t}</b></div><div class="chg"><small>Underneath</small><span style="color:var(--ink);font-size:17px;display:block;margin-top:4px">${need}</span></div>`);
}
function stop() { if (G) { clearTimeout(G.timer); cancelAnimationFrame(G.raf); } if (worker) { worker.terminate(); worker = null; } G = null; app.onclick = null; }
function onTwin(e) { if (!G) return; if (e.data.job === 'twin') { G.twin = e.data.s; if (G.waitTwin) { G.waitTwin = false; ending(); } } else if (e.data.job === 'many') manyIn(e.data); }
function save() { store.set({ seed: G.seed, who: G.who, log: G.log, t: G.w.t, day: dayOf(G.w.t), speed: G.speed, days: G.w.days }); }
const next = cmd => handle(G.gen.next(cmd || null));
function decide(cmd) { if (cmd) { G.log.push({ i: G.idx, c: cmd }); G.pushes++; } G.idx++; next(cmd); }

// things worth keeping in the diary
const KEEP = { confess: 1, comeclean: 1, lie: 1, love: 1, kneel: 1, youdecide: 1, wristsout: 1, rules: 1, pill: 1, toilet: 1, jumpin: 1, breakin: 1, gomine: 1, gonight: 1, plate: 1, glassfloor: 1, keys: 1, shout: 1, makeup: 1, further: 1, stop: 1, askstay: 1, heard: 1, wallkiss: 1, beltkiss: 1 };
function note(e) {
  if (e.type === 'move') { if (KEEP[e.o.id] && (e.first || !e.yes || e.note.secret || e.note.about || e.o.a.bold > .5) || e.first && e.o.a.bold > .4 || e.note.caught) G.diary.push({ t: G.w.t, s: tellMove(e, G.me), q: e.p === G.me ? e.q.id : e.p.id }); return; }
  if (e.type === 'night' && e.dream) G.diary.push({ t: G.w.t, s: dreamLine(e.p, e.dream) });
  if (e.type === 'did' && (e.mile || e.guilt > .3 || e.first && SOLO[e.o.id].q.risk || e.note.win >= 90)) G.diary.push({ t: G.w.t, s: tell(e) });
  if (e.type === 'social' && (e.first && e.o.a.bold >= .25 || e.heat > .5 || e.o.id === 'confront' || e.note.news || !e.yes && e.o.a.bold > .5)) G.diary.push({ t: G.w.t, s: tell(e), q: e.p.id === G.who ? e.q.id : e.p.id });
  if (e.type === 'night') for (const c of e.changes) { const l = changeLine(e.p, c); G.diary.push({ t: G.w.t, s: `${l[0]}: ${l[1]}`, big: c.kind === 'new' || c.kind === 'became' }); }
  if (e.type === 'news') G.diary.push({ t: G.w.t, s: 'Found out: ' + newsLine(e.e, G.w), q: e.x.id });
  if (e.type === 'flood') G.diary.push({ t: G.w.t, s: `The river came up. Carried sandbags for hours, next to ${e.q.d.name}.`, q: e.q.id });
  if (e.type === 'stood') G.diary.push({ t: G.w.t, s: `Waited for ${e.q.d.name}, who never came.`, q: e.q.id });
}
function wait(ms, cmd) { clearTimeout(G.timer); G.ms = (G.ms || 0) + ms; const go = () => { G.skip = null; if (G.tab || G.paused) { G.held = () => next(cmd); return; } next(cmd); }; G.skip = go; G.timer = setTimeout(go, ms / G.speed); }

function handle(r) {
  if (!G) return; const e = r.value; if (r.done) return ending(); if (!e) return;
  G.beat++; if (e.type !== 'decide' && e.type !== 'answer') note(e);
  const me = G.me;
  switch (e.type) {
    case 'decide': {
      if (e.scene) return sceneTurn(e);
      if (G.want) { const k = G.want; G.want = null; const all = rank(me, e.t, true); if (all.some(o => o.key === k)) { G.asked = k; return decide({ key: k }); } flash(`${me.d.name} can’t do that from here right now.`); }
      if (e.balked) return ask(e);
      if (G.stepIn || worthAsking(e)) { G.stepIn = false; return ask(e); }
      return decide(null);
    }
    case 'answer': if (e.scene) return sceneAsked(e); return worthAnswering(e) ? askAnswer(e) : decide(null);
    case 'did': case 'social': return showBeat(e);
    case 'balkA': if (e.scene) { G.sc.lines.push([`${me.d.name} can’t bring ${pron(me)[3]} to do it.`, '']); sceneText(); return wait(1700); } say(`${me.d.name} can’t bring ${pron(me)[3]} to do it.`); return wait(1900);
    case 'scene': return sceneStart(e);
    case 'move': return sceneBeat(e);
    case 'sceneEnd': return sceneOver(e);
    case 'saw': { if (G.sc?.full) { G.sc.lines.push([tellAny(e.beat), `${me.d.name} sees it.`]); sceneText(); return wait(2800); } showSaw(e); return wait(3600); }
    case 'news': { if (e.hit > .3) return modal('News', newsLine(e.e, G.w), fill(`{N} hears it from ${e.via ? G.w.by[e.via].d.name : 'the doorway, with {p} own eyes'}.`, me), [['Take it in', () => next()]]); return next(); }
    case 'stood': say(`${me.d.name} waits for ${e.q.d.name}. The chair opposite stays empty.`, fill('{S} [feels|feel] smaller.', me)); paint(); return wait(3400);
    case 'flood': paint({ q: e.q, at: 'river' }); return modal('The river is coming up', `Everyone is on the bank with sandbags. ${me.d.name} ends up shoulder to shoulder with ${e.q.d.name}.`, fill('Three hours, freezing water, {p} heart going the whole time.', me), [['Keep carrying', () => next()]]);
    case 'night': G.night = e; if (e.dream && G.w.t - (G.lastDream || -999) > 150) { G.lastDream = G.w.t; return showDream(e); } return next();
    case 'wake': return morning(e);
    case 'dayend': return next();
    case 'end': return ending();
  }
  next();
}

// ---- when to stop and ask ---------------------------------------------
const CHARGE = { drink: .4, slots: .5, swim: .45, jam: .7, dance: .3, extra: .35, coast: .05, flirt: .6, kiss: .8, hold: .3, bed: .9, bedLead: 1, bedYield: 1, confide: .6, confront: .9, apologise: .7, invite: .7, decide: .4, defer: .4, gossip: .3, scroll: .02, comfort: .3, paint: .3, music: .3, run: .25, train: .2, help: .2, pray: .15, service: .3, compliment: .2, smoke: .1, weed: .35, pill: .9, line: .8, sleeper: .4, rave: .65, set: .45, cards: .6, steal: .8, drive: .35, swipe: .3, karaoke: .6, spar: .6, tattoo: .9, watch: .9, scene: 1, confession: .5, callhome: .4, fish: .15, flicks: .3, round: .4, askdance: .6, smokewith: .3, threat: .9, uup: 1, photo: 1 };
const nTimes = o => o.solo ? G.me.count[o.a.key] || 0 : G.me.tr['w:' + o.to.id].did?.[o.id] || 0;
const charge = o => { const c = o.move ? Math.min(1, o.a.bold * 1.25 + (o.a.heat ? .1 : 0)) : CHARGE[o.id] || 0, n = nTimes(o); return c * (n > 8 ? .35 : n > 3 ? .7 : 1.15) + (o.st.con > .2 && c > .15 ? .35 : 0); };
function worthAsking(e) {
  const gap = G.beat - G.lastAsk; if (gap < 7) return false; const h = hourOf(e.t), L = e.list, a = e.leaning; let s = charge(a);
  if (e.held && charge(e.held.o) >= .15) s = Math.max(s, charge(e.held.o) + .3);
  const near = L.slice(0, 5).filter(o => o !== a && o.v > a.v - .12); s += Math.max(0, ...near.map(charge)) * .5;
  if (h >= 17 && h < 22 && G.eve !== dayOf(e.t)) s += .55;
  s += Math.min(.4, gap * .012);
  // a choice needs at least two things worth choosing between
  if (s < .95 || L.filter(o => o.v > a.v - .5 && charge(o) >= .27).length < 2) return false; if (h >= 17) G.eve = dayOf(e.t); return true;
}
function worthAnswering(e) { const sk = e.from.id + e.o.id + (e.o.venue || ''), dn = dayOf(e.t); if (G.asked2?.[sk] >= dn - 3 && !isBed(e.o.id)) return false; const y = worthAnswering2(e); if (y) (G.asked2 ||= {})[sk] = dn; return y; }
function worthAnswering2(e) { const c = { flirt: .7, kiss: 1, bed: 1, bedLead: 1, bedYield: 1, invite: 1, confide: .6, decide: .55, defer: .5, hold: .4, apologise: .8, askdance: .75, uup: 1, photo: 1, round: .6, smokewith: .35 }[e.o.id] || 0; const n = G.me.tr['w:' + e.from.id].did?.[e.o.id] || 0; return c - (n > 2 ? .35 : 0) + Math.min(.3, (G.beat - G.lastAsk) * .015) > .72; }

// ================================================================= the screen
function layout() {
  app.innerHTML = `<div class="play"><section class="stage" aria-label="Where ${G.me.d.name} is"><div class="bgs"></div><div class="cast"></div><div class="chips"></div><div class="top"><div class="when"></div><div class="btns"><button class="ic" id="sp" aria-label="Speed">1×</button><button class="ic" id="menu" aria-label="Menu"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 5h14M3 10h14M3 15h14"/></svg></button></div></div></section><section class="panel" aria-live="polite"></section><nav>${[['now', 'Now'], ['head', 'Head'], ['people', 'People'], ['town', 'Town']].map(x => `<button data-tab="${x[0]}" aria-current="${x[0] === 'now'}">${x[1]}</button>`).join('')}</nav></div>`;
  G.hv = feltAll(G.me); G.ht = G.hv.slice(); loop();
  app.onclick = click; $('#sp').textContent = G.speed + '×';
}
function click(e) {
  if (!G) return; const b = e.target.closest('button,[data-at]'); if (!b) { if (G.skip && !G.on && !G.onA && !G.tab && !$('.modal') && e.target.closest('.stage,.panel')) { const f = G.skip; clearTimeout(G.timer); f(); } return; }
  if (b.dataset.tab) return openTab(b.dataset.tab);
  if (b.id === 'sp') { G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 4 : 1; b.textContent = G.speed + '×'; return; }
  if (b.id === 'menu') return menu();
  if (b.id === 'closer') { if (G.sc) G.sc.full = true; b.remove(); return; }
  if (b.id === 'ahead') { if (G.sc) { G.sc.full = false; G.sc.quiet = true; } b.disabled = true; if (G.skip) { const f = G.skip; clearTimeout(G.timer); f(); } return; }
  if (b.id === 'allmoves') return openTab('moves');
  if (b.id === 'step') { G.stepIn = true; b.textContent = `Waiting for ${G.me.d.name} to finish…`; b.disabled = true; return; }
  if (b.dataset.key) { const k = b.dataset.key; if (G.tab) { closeTab(); if (G.on) { G.on(k); } else { G.want = k; flash(`${G.me.d.name} will hear you at the next free moment.`); } return; } if (G.on) return G.on(k); }
  if (b.dataset.yes) return G.onA(b.dataset.yes === '1');
  if (b.dataset.act !== undefined) { const f = G.mact[+b.dataset.act]; closeModal(); return f && f(); }
  if (b.dataset.at) { G.pin = b.dataset.at; return renderTown(); }
}
const PETAL = [];
function loop() { // the halo drifts towards the current values
  let last = 0; const f = t => { if (!G) return; G.raf = requestAnimationFrame(f); if (t - last < 33) return; last = t; const g = $('.fig.me .halo'); if (!g) return; let ch = false; for (let c = 0; c < 6; c++) { const d = G.ht[c] - G.hv[c]; if (Math.abs(d) > .004) { G.hv[c] += d * .09; ch = true; } } if (ch || !g.firstChild) g.innerHTML = halo(G.hv, 104); }; G.raf = requestAnimationFrame(f); void PETAL;
}
function setWhen() { const t = G.w.t; $('.when').innerHTML = `${DOW[dowOf(t)]}, ${clock(t)}<small>Day ${dayOf(t) + 1} of ${G.w.days} · ${esc(G.night2 ? 'later' : placeName(G.me.at === 'home' ? homeOf(G.me) : G.me.at, G.me))}</small>`; }
function setBg(at, night) {
  const h = hourOf(G.w.t), key = at + (night || '') + Math.floor(h * 1.5); if (G.bg === key) return; G.bg = key; const box = $('.bgs'), old = box.lastElementChild;
  const s = scene(at === 'home' ? homeOf(G.me) : at, h, night), d = document.createElement('div'); d.innerHTML = s.svg; const n = d.firstChild; n.classList.add('out'); box.append(n); void n.getBoundingClientRect(); n.classList.remove('out'); if (old) setTimeout(() => old.remove(), 700); while (box.children.length > 2) box.firstChild.remove();
}
const nv = p => mood(feltAll(p), p.need, { drunk: drunk(p) });
const bust = (id, m) => `<svg viewBox="0 0 200 240"><g class="breathe">${head(id, m)}</g></svg>`;
function paint(o = {}) {
  const me = G.me, w = G.w, at = o.at || me.at, night = o.night; setBg(at, night); setWhen(); const cast = $('.cast');
  $('.stage').classList.toggle('bedded', night === 'bed'); if (night === 'bed') { cast.innerHTML = `<div class="bedwrap">${bedView(me.id, null, o.mood || nv(me), null, 0)}</div>`; return; }
  if (night) { cast.innerHTML = ''; return; }
  const q = o.q, m = o.mood || nv(me); if (q) { m.gx = 1; } else if (!m.gx) m.gx = Math.sin(G.beat) * .6; G.face = m;
  const by = w.people.filter(p => p !== me && p !== q && p.at === at && !p.asleep && at !== 'home').slice(0, 3);
  for (const p of w.people) if (p.at === at && at !== 'home') G.seenAt[p.id] = { at, t: w.t };
  let f = $('.fig.me', cast);
  if (!f) { cast.innerHTML = `<div class="fig me"><svg viewBox="0 0 200 240"><g class="halo" transform="translate(100 94)"></g><g class="breathe mine"></g></svg></div><div class="oth"></div>`; f = $('.fig.me', cast); $('.halo', f).innerHTML = halo(G.hv, 104); }
  f.style.left = q && !o.phone ? '33%' : by.length ? '46%' : '50%'; $('.mine', f).innerHTML = head(me.id, m);
  $('.oth', cast).innerHTML = (q && !o.phone ? `<div class="fig them" style="left:76%">${G.xray ? bustX(q, o.moodQ) : bust(q.id, Object.assign(o.moodQ || nv(q), { gx: -1 }))}</div>` : '') + (q && o.phone ? `<div class="phone"><b>${q.d.name}</b>${portrait(q.id, o.moodQ || nv(q))}</div>` : '') + by.map((p, i) => `<div class="fig by" style="left:${(q ? [55, 92, 12] : [15, 86, 68])[i]}%">${G.xray ? bustX(p) : bust(p.id, nv(p))}</div>`).join('');
}
const bustX = (p, m) => `<svg viewBox="0 0 200 240"><g transform="translate(100 94)">${halo(feltAll(p), 96, { ring: false })}</g><g class="breathe">${head(p.id, m || nv(p))}</g></svg>`;
function chips(d) { const l = d.map((x, i) => [x, i]).filter(x => Math.abs(x[0]) > .09).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 3); $('.chips').innerHTML = l.map(([x, i], k) => `<span class="chip" style="background:${COLS[i]};animation-delay:${k * .09}s${x < 0 ? ';opacity:.75' : ''}">${CNAME[i]} ${x > 0 ? '↑' : '↓'}${Math.abs(x) > .3 ? (x > 0 ? '↑' : '↓') : ''}</span>`).join(''); }
function say(a, b, c) { $('.panel').innerHTML = `<p class="say new">${esc(a)}${b ? `<span class="in">${esc(b)}</span>` : ''}</p>${c ? `<p class="les"><b>${G.me.d.name} remembers</b>${esc(c)}</p>` : ''}<div class="bar"><button class="ghost" id="step">Step in</button></div>`; G.on = null; }
function flash(t) { const d = document.createElement('div'); d.className = 'when'; d.style.cssText = 'position:absolute;z-index:9;left:14px;right:14px;top:84px;text-align:center'; d.textContent = t; $('.stage').append(d); setTimeout(() => d.remove(), 2600); }

// routine runs past quickly, moments that matter get their time
function matters(e) {
  const me = G.me, mine = e.type === 'did' || e.p === me; if (e.info?.forced && mine) return true;
  if (e.type === 'did') { const l = [e.o.id, dayOf(G.w.t)].join(); if (e.mile || e.note.win > 20) return true; if ((e.guilt > .22 && CHARGE[e.o.id] > .12 || e.first && CHARGE[e.o.id] >= .2 || CHARGE[e.o.id] >= .4 && e.o.id !== 'slots') && G.lastBig !== l) { G.lastBig = l; return true; } }
  else { const n = me.tr['w:' + (mine ? e.q : e.p).id].did?.[e.o.id] || 0; if (e.heat > .5 || e.o.id === 'confront' || e.note.news || e.note.agree < -.08 && n < 3 || e.o.a.bold > .2 && (n < 3 || !e.yes && e.o.a.bold > .5)) return true; }
  return G.beat - (G.lastFlavour || 0) > 9 && e.o.id !== 'work' && e.o.id !== 'sleep';
}
function tick(t) { G.tick = [...(G.tick || []), [clock(G.w.t), t]].slice(-4); let u = $('.tick'); if (!u) { $('.panel').innerHTML = '<ol class="tick"></ol><div class="bar"><button class="ghost" id="step">Step in</button></div>'; u = $('.tick'); G.on = null; } if (G.stepIn) { const b = $('#step'); if (b) { b.disabled = true; b.textContent = `Waiting for ${G.me.d.name} to finish…`; } } u.innerHTML = G.tick.map(x => `<li><time>${x[0]}</time>${esc(x[1])}</li>`).join(''); }
function showBeat(e) {
  const me = G.me, mine = e.type === 'did' || e.p === me, q = e.type === 'social' ? (mine ? e.q : e.p) : null, d = mine ? e.d : e.dq, post = mine ? e.post : e.postQ;
  if (e.note?.awake) return showAwake(e);
  const night = e.o.id === 'touchself' ? true : e.o.id === 'sleep' ? 'bed' : false;
  G.ht = mine ? e.pre : e.preQ;
  const heat = e.heat || 0, m1 = mood(post, me.need, { heat, drunk: drunk(me), talk: e.type === 'social' && mine ? .3 : 0 });
  const mq = q && mood(mine ? e.postQ : e.post, q.need, { heat, anger: e.o.id === 'confront' ? 1 : 0, talk: mine ? 0 : .4 }); if (e.o.id === 'confront') m1.anger = .9; if (e.o.id === 'sleep') m1.closed = 1;
  paint({ q, phone: e.o.a.remote, mood: m1, moodQ: mq, night });
  if (!matters(e)) { G.ht = post; $('.chips').innerHTML = ''; tick(shortLine(e, me)); return wait(e.o.id === 'sleep' ? 700 : 430); }
  G.lastFlavour = G.beat; G.tick = [];
  let t = tell(e); const fr = e.info?.forced && mine ? 1 : 0, ins = inside(e, me, mine); G.ht = post; chips(d);
  if (e.info?.held && mine && !fr && e.info.held.con > .3) t = fill(`{N} wants to ${low(label(me, e.info.held.o))}, and doesn’t. `, me) + t;
  const les = lessonLine(me, mine ? e.lesson : e.lessonQ), show = les && (fr || e.first || heat > .5 || (mine ? e.lesson : e.lessonQ).size > .035);
  say(t, ins, show ? les : ''); if (e.o.id === 'sleep') return wait(1300);
  const len = 900 + t.length * 26 + (ins ? 700 : 0) + (show ? 900 : 0); wait(Math.min(5600, len + (heat > .5 || e.first && q ? 1100 : 0) + (e.mile ? 1500 : 0)));
}
const low = s => s[0].toLowerCase() + s.slice(1);
const tellAny = b => b.type === 'move' ? tellMove(b, G.me) : tell(b);
function showSaw(e) { const b = e.beat; paint(); $('.oth').innerHTML = [b.p, b.q].filter(Boolean).map((p, i) => `<div class="fig them" style="left:${[68, 90][i]}%;width:min(44%,28vh,250px)">${bust(p.id, Object.assign(nv(p), { gx: i ? -1 : 1 }))}</div>`).join(''); $('.fig.me').style.left = '26%'; const line = tellAny(b); say(line, `${G.me.d.name} sees it.`); G.diary.push({ t: G.w.t, s: 'Saw: ' + line, q: b.p.id }); }

// ---- the second layer: two people, five minutes at a time ---------------
// which scenes are worth slowing down for: there is room for a few a day
function closeUp(s, e) {
  const me = G.me, q = s.a === me ? s.b : s.a, T = me.tr['w:' + q.id], h = hourOf(G.w.t), day = dayOf(G.w.t); if (G.fullDay !== day) { G.fullDay = day; G.fulls = G.sa = 0; }
  let v = { date: .8, bed: .8, bedLead: .9, bedYield: .9, kiss: .8, uup: 1, confront: 1, threat: 1, bedtime: .6, flirt: .6, hold: .6, confide: .6, askdance: .7, round: .3, apologise: .6 }[s.open] ?? .15;
  if (G.pushed) v += .6; if (s.first) v += .25; v += Math.min(.4, T.pull * .8) + Math.min(.3, T.hurt); if (h >= 18 || h < 4) v += .25; if (me.d.spouse === q.id) v -= .15 * Math.min(3, G.sawSpouse || 0);
  void e; return v > [.45, .6, .95, 1.35][Math.min(3, G.fulls)];
}
const ZOOM = { confess: 1, comeclean: 1, askwhere: 1, gomine: 1, gonight: 1, shout: 1, plate: 1, glassfloor: 1, keys: 1, love: 1, kneel: 1, youdecide: 1, wristsout: 1, wallkiss: 1, beltkiss: 1, pill: 1, toilet: 1, breakin: 1, jumpin: 1, makeup: 1, further: 1, heard: 1, cry: 1, stop: 1 };
function sceneStart(e) {
  const s = e.s, me = G.me, q = s.a === me ? s.b : s.a, full = closeUp(s, e); G.pushed = false; G.sc = { s, q, full, lines: [], asked: G.beat, seen: 0, hush: 0 };
  if (!full) { $('.panel').innerHTML.includes('id="closer"') || void 0; tick(sceneIntro(s, me, q)); addCloser(); return wait(1150); }
  zoom(); G.sc.lines.push([whereLine(s, me), '']); sceneStage(); sceneText(); return wait(2100);
}
const sceneIntro = (s, me, q) => s.open === 'bedtime' ? `Goes to bed with ${q.d.name}` : `With ${q.d.name}`;
function addCloser() { const b = $('.panel .bar'); if (b && !$('#closer')) b.insertAdjacentHTML('afterbegin', '<button class="ghost" id="closer">Look closer</button>'); }
function zoom() { const c = G.sc; if (c.counted) return; c.counted = c.full = true; G.fulls = (G.fulls || 0) + 1; if (G.me.d.spouse === c.q.id) G.sawSpouse = (G.sawSpouse || 0) + 1; G.tick = []; }
function sceneMin() { const t = G.w.t + (G.w.min || 0) / 15; $('.when').innerHTML = `${DOW[dowOf(G.w.t)]}, ${clock(t)}<small>${esc(placeName(G.sc.s.at, G.me))}, with ${G.sc.q.d.name}</small>`; }
// both bodies, as near to each other as the moment is
function sceneStage(o = {}) {
  const { s, q } = G.sc, me = G.me, v = o.view || s, bed = v.pose === 'bed', cast = $('.cast'), st = $('.stage'); $('.chips').innerHTML = '';
  setBg(s.at, v.skin && s.at !== 'h:car' && s.at !== 'boathouse' ? true : bed ? 'bed' : false); sceneMin(); st.classList.toggle('bedded', bed && !v.skin); st.style.setProperty('--heat', Math.max(0, v.heat - .1).toFixed(2)); st.style.setProperty('--tense', Math.max(0, v.tense - .15).toFixed(2)); st.classList.add('close');
  if (v.skin) { cast.innerHTML = ''; return; }
  const mm = Object.assign(o.mood || nv(me), { gx: 1 }), mq = Object.assign(o.moodQ || nv(q), { gx: -1 }); for (const m of [mm, mq]) { m.blush = Math.max(m.blush, v.heat * .8 - .15); if (v.near > .9 && v.heat > .75 && !bed) m.closed = 1; }
  if (bed) { cast.innerHTML = `<div class="bedwrap">${bedView(me.id, q.id, mm, mq, v.near)}</div>`; return; }
  let f = $('.fig.me', cast); if (!f || !$('.fig.co', cast)) { cast.innerHTML = `<div class="fig me"><svg viewBox="0 0 200 240"><g class="halo" transform="translate(100 94)"></g><g class="breathe mine"></g></svg></div><div class="oth"></div><div class="fig co"><svg viewBox="0 0 200 240"><g class="breathe its"></g></svg></div>`; f = $('.fig.me', cast); $('.halo', f).innerHTML = halo(G.hv, 104); }
  const g = $('.fig.co', cast), n = v.near, w2 = $('.stage').clientWidth > 700 ? 1 : .72; f.style.left = 50 - (24 - n * 8) * (w2 < 1 ? 1.05 : .9) + '%'; g.style.left = 50 + (26 - n * 8) * (w2 < 1 ? 1.05 : .9) + '%'; f.style.setProperty('--tilt', n * 5 + 'deg'); g.style.setProperty('--tilt', -n * 5 + 'deg'); f.classList.toggle('dance', v.pose === 'dance'); g.classList.toggle('dance', v.pose === 'dance');
  $('.mine', f).innerHTML = head(me.id, mm); $('.its', g).innerHTML = (G.xray ? `<g transform="translate(100 94)">${halo(feltAll(q), 96, { ring: false })}</g>` : '') + head(q.id, mq);
}
function sceneText(clue) {
  const L2 = G.sc.lines, last = L2[L2.length - 1], old = L2.slice(-3, -1); $('.panel').innerHTML = `<div class="script">${old.map(x => `<p>${esc(x[0])}</p>`).join('')}</div>${last ? `<p class="say new">${esc(last[0])}${last[1] ? `<span class="in">${esc(last[1])}</span>` : ''}</p>` : ''}${clue ? `<p class="clue">${esc(clue)}</p>` : ''}<div class="bar"><button class="ghost" id="step">Step in</button><button class="ghost" id="ahead">Skip ahead</button></div>`; G.on = null; if (G.stepIn) { const b = $('#step'); b.disabled = true; b.textContent = 'Waiting for a gap…'; }
}
// a turn that is ours
function sceneTurn(e) {
  const c = G.sc || (G.sc = { s: e.scene, q: e.scene.a === G.me ? e.scene.b : e.scene.a, full: false, lines: [], asked: 0, seen: 0, hush: 0 }); if (G.want) { const k = G.want; if (k.startsWith('m:')) { G.want = null; if (e.list.some(o => o.key === k)) return decide({ key: k }); } else if (e.list.some(o => o.id === 'leave')) return decide({ key: 'm:leave' }); }
  if (e.balked) return askMove(e); if (G.stepIn) { G.stepIn = false; zoom(); return askMove(e); }
  if (!c.full) { if (!c.quiet && ZOOM[e.leaning.id] && G.fulls < 4) zoom(); else return decide(null); }
  const gap = c.seen - c.asked2, L2 = e.list, a = e.leaning, near = L2.slice(0, 7).filter(o => o.v > a.v - .3); let s2 = charge(a) * .8; if (e.held) s2 = Math.max(s2, charge(e.held.o) + .3); s2 += Math.max(0, ...near.filter(o => o !== a).map(charge)) * .5; s2 += Math.min(.5, (c.asked2 === undefined ? 3 : gap) * .1);
  if ((c.asked2 === undefined ? c.seen >= 1 : gap >= 2) && s2 > (c.asks || 0) * .07 + .5 + (G.sa || 0) * .08) return askMove(e); return decide(null);
}
function askMove(e) {
  const c = G.sc, me = G.me, n = me.d.name, pr = pron(me); c.asked2 = c.seen; c.asks = (c.asks || 0) + 1; G.sa = (G.sa || 0) + 1; G.lastAsk = G.beat; G.lastE = e; sceneStage(); if (e.held && charge(e.held.o) < .15) e.held = null;
  const list = [e.leaning]; if (e.balked) list.push(e.balked.o); if (e.held) list.push(e.held.o); const uniq = list.filter((o, i) => list.findIndex(x => x.key === o.key) === i), cats = {}; for (const o of uniq) cats[catOf(o)] = 1;
  for (const o of e.list.slice().sort((x, y) => y.v + charge(y) * .5 - x.v - charge(x) * .5)) { if (uniq.length >= (innerHeight < 900 && innerWidth < 900 ? 3 : 4)) break; if (uniq.some(x => x.key === o.key) || o.id === 'leave' || (cats[catOf(o)] || 0) >= 1 && uniq.length < 3 || (cats[catOf(o)] || 0) >= 2 || o.v < -.35) continue; uniq.push(o); cats[catOf(o)] = (cats[catOf(o)] || 0) + 1; }
  e.show = uniq; const last = c.lines[c.lines.length - 1]; let h = `What does ${n} do?`, s2 = tellClue(c.q, c.s, me);
  if (e.balked) { h = `${n} won’t.`; s2 = e.balked.belief ? `“${BELIEFS[e.balked.belief].t}.” You can push harder.` : 'You can push harder.'; } else if (e.held && e.held.con > .15) { h = `${n} wants to ${dot(low(label(me, e.held.o)))}`; s2 = `${cap(pr[0])} ${me.d.g === 'n' ? 'are' : 'is'} talking ${pr[3]} out of it.`; }
  const lv = e.list.find(o => o.id === 'leave');
  $('.panel').innerHTML = `${last ? `<div class="script one"><p>${esc(last[0])}</p></div>` : ''}<h2 class="ask">${esc(h)}</h2>${s2 ? `<p class="sub">${esc(s2)}</p>` : ''}${uniq.map(o => optHtml(o, e, o === e.leaning, e.held && o === e.held.o ? 'holding back' : e.balked && o === e.balked.o ? 'push harder' : '')).join('')}<div class="bar"><button class="ghost" id="allmoves">Something else</button>${lv && e.leaning !== lv ? '<button class="ghost" data-key="m:leave">Leave</button>' : ''}<button class="ghost" data-key="-">Let ${pr[1]} choose</button></div>`;
  G.on = k => { G.on = null; if (k !== '-' && !k.startsWith('m:')) { G.want = k; return decide({ key: 'm:leave' }); } decide(k === '-' ? null : { key: k }); };
}
const dot = t => /[.?!]”?$/.test(t) ? t : t + '.';
const catOf = o => o.a.cat === 'sex' ? 'sx_' + o.a.grp : o.a.cat;
const CATS = { talk: 'Talk', touch: 'Get closer', power: 'Giving and taking orders', use: 'Have something', do: 'Do something', go: 'Go somewhere', fight: 'Fight', bed: 'In bed', sx_clothes: 'Clothes', sx_warm: 'Warming up', sx_hands: 'Hands and mouths', sx_talk: 'Talking', sx_control: 'Orders, holding down, tying', sx_practical: 'Practical', sx_sex: 'Having sex', sx_climax: 'Coming, or stopping', after: 'After', end: 'End it' };
function renderMoves() {
  const e = G.lastE; if (!e?.scene || !G.on) return closeTab(); const by = {}; for (const o of e.list.slice().sort((a, b) => b.v - a.v)) (by[catOf(o)] ||= []).push(o);
  $('.sheet').innerHTML = `<h2>With ${G.sc.q.d.name}</h2><p class="lead">Everything ${G.me.d.name} could do in this moment. ${cap(pron(G.me)[0])} may refuse, and so may ${G.sc.q.d.name}.</p>${Object.keys(CATS).filter(k => by[k]).map(k => `<h3>${CATS[k]}</h3>${by[k].map(o => optHtml(o, { list: e.list, tries: 0 }, false)).join('')}`).join('')}<div class="bar" style="padding-top:18px"><button class="ghost" data-tab="now">Back</button></div>`;
}
// a turn that is theirs, and is about us
function sceneAsked(e) {
  const c = G.sc, k = e.from.id + e.o.id; if (!c.full && !c.quiet && ZOOM[e.o.id] && G.fulls < 4) zoom(); const ch = Math.min(1, e.o.a.bold * 1.3 + (e.o.a.heat || 0) * .35), day = dayOf(e.t), seen = (G.askedM ||= {})[k];
  if (e.o.a.cat === 'sex' && !e.an.yes) return decide(null); const must = ['further', 'gonight', 'pill', 'toilet', 'youdecide', 'wristsout', 'gomine'].includes(e.o.id) && !(seen >= day - 1); if (!(c.full || must && !c.quiet) || ch < .42 || seen >= day - 2 && !must || c.seen - (c.asked2 ?? -9) < 2 && !must) return decide(null);
  if (!c.full) zoom(); G.askedM[k] = day; c.asked2 = c.seen; c.asks = (c.asks || 0) + 1; G.sa = (G.sa || 0) + 1; sceneStage(); askAnswer(e, true);
}
function sceneBeat(e) {
  const c = G.sc, me = G.me, mine = e.p === me; if (!c) return next(); G.ht = mine ? e.post : e.postQ; const big = ZOOM[e.o.id] && (e.yes || e.o.a.bold > .5);
  if (!c.full && !c.quiet && big && G.fulls < 4) { zoom(); c.lines.push([whereLine(c.s, me), '']); }
  if (!c.full) { setWhen(); addCloser(); return wait(e.info?.forced ? 900 : 70); }
  c.seen++; const m1 = mood(mine ? e.post : e.postQ, me.need, { heat: e.heat, drunk: drunk(me), talk: mine && e.o.a.cat === 'talk' ? .5 : 0 }), m2 = mood(mine ? e.postQ : e.post, c.q.need, { heat: e.heat, drunk: drunk(c.q), talk: !mine && e.o.a.cat === 'talk' ? .5 : 0 }); if (e.o.a.cat === 'fight' && e.o.a.hostile) (mine ? m1 : m2).anger = 1; if (!e.yes) (mine ? m1 : m2).smile = -.4; if (e.o.id === 'pretend' || e.o.id === 'sleepnow') (mine ? m1 : m2).closed = 1; if (e.o.id === 'kiss' && e.yes) m1.closed = m2.closed = 1;
  sceneStage({ view: e.view, mood: m1, moodQ: m2 });
  // a long evening skips over the small change
  const small = !e.info?.forced && !e.first && e.yes && e.o.a.bold < .2 && !e.note.topic && !e.note.news && !e.note.secret; if (small && c.lines.length > 6 && c.hush < 1) { c.hush++; return wait(350); } c.hush = 0;
  let t = tellMove(e, me); if (e.info?.held && mine && !e.info.forced && e.info.held.con > .3 && charge(e.info.held.o) > .3) t = fill(`{N} wants to ${low(label(me, e.info.held.o))}, and doesn’t. `, me) + t;
  const ins = insideMove(e, me), les = lessonLine(me, mine ? e.lesson : e.lessonQ), show = les && (e.info?.forced && mine || e.first && e.o.a.bold > .3); c.lines.push([t, ins]); sceneText(c.seen % 3 === 0 ? tellClue(c.q, c.s, me) : ''); if (show) $('.panel .bar').insertAdjacentHTML('beforebegin', `<p class="les"><b>${me.d.name} remembers</b>${esc(les)}</p>`);
  chips((mine ? e.d : e.dq).map(x => x * 2)); wait(Math.min(6500, 1000 + t.length * 27 + (ins ? 600 : 0) + (show ? 900 : 0) + (big ? 800 : 0)));
}
function sceneOver(e) {
  const c = G.sc, me = G.me; G.sc = null; const st = $('.stage'), done = () => { st.classList.remove('close', 'bedded'); st.style.setProperty('--heat', 0); st.style.setProperty('--tense', 0); G.bg = ''; };
  if (!c || !c.full) { done(); paint(); G.lastFlavour = G.beat; G.tick = (G.tick || []).slice(0, -1); tick(sceneShort(e.s, me) + (e.s.n > 7 ? `, ${Math.round(e.s.n * 5 / 15) * 15} minutes` : '')); return wait(e.s.n > 3 ? 1100 : 500); }
  G.sc = c; const m = e.why === 'sleep' ? { closed: 1 } : {}; sceneStage({ mood: Object.assign(nv(me), m), moodQ: Object.assign(nv(c.q), m) }); c.lines.push([tellEnd(e), '']); sceneText(); $('.panel .bar').remove(); G.sc = null; G.diary.push({ t: G.w.t, s: sceneShort(e.s, me) + '.', q: c.q.id }); done(); wait(2900);
}
// ---- the night ----------------------------------------------------------
function showAwake(e) {
  const n = e.note.awake, me = G.me; G.ht = e.post; paint({ night: 'bed', mood: mood(e.post, { sleep: .4 }, { gy: -1 }) }); if (n !== 1 && n % 3) { tick(`Awake`); return wait(420); }
  G.lastFlavour = G.beat; G.tick = []; say(tell(e), inside(e, me)); wait(3600);
}
function showDream(e) {
  const d = e.dream, who = d.who; $('.dream')?.remove(); const v = document.createElement('div'); v.className = 'dream'; const vv = d.d.map(x => Math.max(-.6, Math.min(1.1, x * 7 + .1)));
  v.innerHTML = `<svg viewBox="-200 -240 400 480" preserveAspectRatio="xMidYMid slice"><g class="spin">${halo(vv, 190, { ring: false })}</g><g class="spin back" transform="scale(.6)">${halo(vv.slice().reverse(), 190, { ring: false })}</g>${who ? `<g class="drift" transform="translate(-100 -100)">${head(who, mood([.2, .3, 0, .4, .2, .4], {}, { closed: d.k % 2 }), { pj: true })}</g>` : ''}</svg>`; $('.stage').append(v);
  $('.panel').innerHTML = `<p class="say new">${esc(dreamLine(G.me, d))}</p>`; G.on = null; $('.chips').innerHTML = ''; const f = G.gen; wait(5200); const g = G.skip; clearTimeout(G.timer); const go = () => { v.remove(); if (G && G.gen === f) g(); }; G.skip = go; G.timer = setTimeout(go, 5200 / G.speed);
}

// ---- options -----------------------------------------------------------
function colour(o) { const w = o.why.filter(x => x.v > 0).sort((a, b) => b.v - a.v)[0]; if (!w) return '#5b7a7d'; return w.kind === 'chem' ? COLS[w.x] : w.kind === 'pull' ? COLS[0] : w.kind === 'need' ? (w.x === 'desire' ? COLS[5] : '#f7f1e4') : COLS[4]; }
// how it went the last time, straight from this person's own memory
function lastTime(o) {
  if (o.id === 'leave') return ''; if (['cook', 'snack', 'packed', 'lunch', 'sleep', 'nap', 'work', 'coast', 'invite'].includes(o.id)) return '';
  const me = G.me, t = G.w.t; let m = null; for (let i = me.mem.length - 1; i >= 0 && !m; i--) { const x = me.mem[i]; if (x.act === o.id && (o.solo || x.who === o.to.id && x.me)) m = x; }
  if (!m) return o.solo && !me.tr[o.a.key]?.n && t > TPD * 2 ? 'never tried it' : ''; const ago = dayOf(t) - m.day; if (ago > 6) return '';
  const when = ago === 0 ? 'earlier' : ago === 1 ? 'yesterday' : `on ${DOW[dowOf(m.t)]}`;
  return m.yes === false ? `got a no ${when}` : m.worth > .12 ? `it helped ${when}` : m.worth < .01 ? `did nothing for ${pron(me)[1]} ${when}` : '';
}
function optHtml(o, e, lean, tag) {
  const me = G.me, last = lastTime(o), out = o.id === 'leave' && e.scene?.outO?.[e.scene.a === me ? 0 : 1], w = out ? [`and ${low(label(me, out))}`] : [...whyText(me, o, 1, last ? 1 : 2), ...(last ? [last] : [])], con = o.st.con > .15 && o.st.topCon ? `but “${BELIEFS[o.st.topCon].t}”` : whyText(me, o, -1, 1).filter(() => o.v < 0).map(x => 'but ' + x)[0] || '', top = Math.max(.3, ...(e.show || [o]).map(x => x.v)), s = Math.round(Math.max(9, Math.min(34, 34 * Math.sqrt(Math.max(.05, o.v + .12) / (top + .12)))));
  if (!tag && !lean) { const c = comply(me, o, e.list[0], e.tries || 0).p; tag = c > .85 ? '' : c > .5 ? 'reluctant' : c > .18 ? 'will resist' : 'will fight you'; }
  return `<button class="opt ${lean ? 'lean' : ''}" data-key="${esc(o.key)}"><i class="dot" style="width:${s}px;height:${s}px;background:${colour(o)}"></i><span><b>${esc(label(me, o))}</b><small>${esc(w.join(', '))}${con ? `${w.length ? ' ' : ''}<i>${esc(con)}</i>` : ''}</small></span><span class="tag">${lean ? 'leaning' : tag || ''}</span></button>`;
}
function ask(e) {
  const me = G.me; G.lastAsk = G.beat; G.lastE = e; paint(); G.ht = feltAll(me); $('.chips').innerHTML = '';
  if (e.held && charge(e.held.o) < .15) e.held = null;
  const list = [e.leaning]; if (e.held) list.push(e.held.o); if (e.balked) list.splice(1, 0, e.balked.o);
  const uniq = list.filter((o, i) => list.findIndex(x => x.key === o.key) === i); list.length = 0; list.push(...uniq);
  // fill up with what they want most, favouring things that lead somewhere, and one per person or activity
  const kinds = new Set(list.map(kind)); for (const o of e.list.slice().sort((a, b) => b.v + charge(b) * .45 - a.v - charge(a) * .45)) { if (list.length >= 4) break; if (list.includes(o) || kinds.has(kind(o)) || o.v < -.2) continue; list.push(o); kinds.add(kind(o)); }
  e.show = list; const n = me.d.name; let h, s = '';
  if (e.balked) { h = `${n} won’t.`; s = e.balked.belief ? `“${BELIEFS[e.balked.belief].t}.” You can push harder. It costs ${pron(me)[1]}.` : `You can push harder. It costs ${pron(me)[1]}.`; }
  else if (e.held && e.held.con > .15) { h = `${n} wants to ${dot(low(label(me, e.held.o)))}`; s = `${cap(pron(me)[0])} ${me.d.g === 'n' ? 'are' : 'is'} talking ${pron(me)[3]} out of it.`; }
  else if (hourOf(e.t) >= 17 && G.firstEve !== dayOf(e.t)) { h = `The evening is ${n}’s.`; G.firstEve = dayOf(e.t); }
  else h = `What should ${n} do?`;
  if (!G.taught) { G.taught = true; s = s || `The bigger the dot, the more ${pron(me)[0]} want${me.d.g === 'n' ? '' : 's'} it. Pick one to push ${pron(me)[1]}.`; }
  $('.panel').innerHTML = `<h2 class="ask">${esc(h)}</h2>${s ? `<p class="sub">${esc(s)}</p>` : ''}${list.map(o => optHtml(o, e, o === e.leaning, e.held && o === e.held.o ? 'holding back' : e.balked && o === e.balked.o ? 'push harder' : '')).join('')}<div class="bar"><button class="ghost" data-tab="town">Something else</button><button class="ghost" data-key="-">Let ${pron(me)[1]} choose</button></div>`;
  G.on = k => { G.on = null; G.pushed = k !== '-' && !!e.list.find(o => o.key === k && o.to); decide(k === '-' ? null : { key: k }); };
}
const kind = o => o.solo ? o.a.key : o.to.id;
function askAnswer(e, inScene) {
  const me = G.me, q = e.from; G.lastAsk = G.beat; const heat = e.o.a.heat || 0, last = inScene && G.sc.lines[G.sc.lines.length - 1]; if (!inScene) paint({ q, phone: e.o.a.remote, moodQ: Object.assign(nv(q), { gx: -1 }), mood: Object.assign(nv(me), { blush: heat > .3 && lust(me, q) > .1 ? .8 : 0 }) }); $('.chips').innerHTML = '';
  const r = e.an.r, pro = whyText(me, r, 1, 2), con = [...(r.st.topCon && r.st.con > .12 ? [`“${BELIEFS[r.st.topCon].t}”`] : []), ...whyText(me, r, -1, 2)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
  const lean = e.an.yes ? `${me.d.name} is about to say yes.` : `${me.d.name} is about to say no.`;
  const op = (yes, t, w) => `<button class="opt ${yes === e.an.yes ? 'lean' : ''}" data-yes="${yes ? 1 : 0}"><i class="dot" style="width:22px;height:22px;background:${yes ? COLS[5] : '#5b7a7d'}"></i><span><b>${t}</b><small>${esc(w.join(', '))}</small></span><span class="tag">${yes === e.an.yes ? 'leaning' : ''}</span></button>`;
  $('.panel').innerHTML = `${last ? `<div class="script one"><p>${esc(last[0])}</p></div>` : ''}<h2 class="ask">${esc(dot(offer(me, q, e.o)))}</h2><p class="sub">${lean}</p>${op(true, heat ? 'Go with it' : e.o.id === 'invite' ? 'Say yes' : 'Let it happen', pro)}${op(false, heat > .6 ? 'No' : 'Turn it down', con)}<div class="bar"></div>`;
  G.onA = yes => { G.onA = null; if (yes && !inScene) G.pushed = true; decide(yes === e.an.yes ? null : { yes }); };
}

// ---- cards -------------------------------------------------------------
function modal(kick, title, text, acts, extra = '') { closeModal(); G.mact = acts.map(a => a[1]); const d = document.createElement('div'); d.className = 'modal'; d.innerHTML = `<div role="dialog" aria-modal="true">${kick ? `<p class="kick">${esc(kick)}</p>` : ''}<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}${extra}${acts.map((a, i) => `<button class="${i ? 'ghost' : 'solid'}" data-act="${i}">${esc(a[0])}</button>`).join('')}</div>`; $('.play').append(d); d.firstChild.tabIndex = -1; d.firstChild.focus({ preventScroll: true }); }
const closeModal = () => $('.modal')?.remove();
function menu() { G.paused = true; clearTimeout(G.timer); const again = () => { G.paused = false; if (G.held) { const f = G.held; G.held = null; f(); } else if (!G.on && !G.onA && !$('.morning')) wait(600); }; modal('', 'Paused', '', [['Keep going', again], [G.xray ? 'Stop looking inside other people' : 'Look inside everyone (shows secrets)', () => { G.xray = !G.xray; again(); }], ['Leave this life', () => choose(G.seed)]]); }
function morning(e) {
  save(); const ch = (G.night?.changes || []), big = ch.filter(c => ['new', 'became', 'pulled', 'lost', 'fired'].includes(c.kind)); G.night = null; G.bg = '';
  $('.morning')?.remove(); const m = document.createElement('div'); m.className = 'morning'; m.innerHTML = town(hourOf(G.w.t) < 6 ? 6.4 : Math.min(9, hourOf(G.w.t) + .6)) + `<h2>${DOW[dowOf(G.w.t)]}<small>Day ${dayOf(G.w.t) + 1}. ${left()}</small></h2>`; $('.stage').append(m); setWhen(); $('.chips').innerHTML = ''; G.ht = feltAll(G.me);
  const go = () => { m.style.transition = 'opacity .6s'; m.style.opacity = 0; setTimeout(() => m.remove(), 600); next(); };
  const al = afterLine(G.me, e.after, e.with); $('.panel').innerHTML = `<p class="say new">${esc(al || wakeLine())}</p><div class="bar"><button class="ghost" id="step">Step in</button></div>`;
  if (big.length) return setTimeout(() => G && modal(`${G.me.d.name} slept on it`, big.length > 1 ? 'Something has settled overnight.' : 'Something has settled overnight.', '', [['Get up', go]], big.map(c => { const l = changeLine(G.me, c); return `<div class="chg"><small>${esc(l[0])}</small><b>${esc(l[1])}</b><span>${esc(l[2])}</span></div>`; }).join('')), 900 / G.speed);
  clearTimeout(G.timer); const on = () => { G.skip = null; if (G.tab || G.paused) G.held = go; else go(); }; G.skip = on; G.timer = setTimeout(on, (al ? 4200 : 2300) / G.speed);
}
const left = () => { const n = G.w.days - dayOf(G.w.t) - 1; return n > 1 ? `${n} days left after this one.` : n === 1 ? 'One day left after this one.' : 'The last day.'; };
function wakeLine() {
  const p = G.me, f = feltAll(p), i = [[p.need.sleep > .25, '{N} wakes up tired.'], [p.opp[3] > .17 && f[3] < -.2, '{N} wakes with {p} hands already restless.'], [f[3] < -.35, '{N} wakes up with {p} jaw clenched.'], [f[5] < -.25, '{N} wakes on one side of a wide bed.'], [f[4] > .4, '{N} wakes before the alarm, and doesn’t mind.'], [f[4] < -.2, '{N} looks at the ceiling and does a short, unkind sum.'], [f[2] < -.15, '{N} wakes slowly, in pieces.'], [f[1] > .1, '{N} wakes up well.']].find(x => x[0]);
  return fill(i ? i[1] : '{N} opens {p} eyes.', p);
}

// ================================================================= tabs
function openTab(t) { if (t === 'now') return closeTab(); if (!G) return; G.tab = t; $('.sheet')?.remove(); const d = document.createElement('div'); d.className = 'sheet'; $('.play').append(d); document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === t)); ({ head: renderHead, people: renderPeople, moves: renderMoves, town: () => { G.pin = null; renderTown(); } })[t](); d.scrollTop = 0; }
function closeTab() { $('.sheet')?.remove(); G.tab = null; document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === 'now')); if (G.held && !G.paused) { const f = G.held; G.held = null; f(); } }
const meter = (v, c = '') => `<span class="m ${c}"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></span>`;
function stateWord(p, c) { const f = felt(p, c), I = [.32, .34, .08, .3, .34, .3][c], d = f - I, used = p.opp[c]; const w = c === 2 ? (d > .3 ? 'on edge' : d < -.25 ? 'half asleep' : 'about right') : d < -.5 ? 'very low' : d < -.22 ? 'low' : d > .3 ? 'high' : 'about right'; return w + (used > .13 ? ', and the body has got used to more' : ''); }
function backing(p, id) { // the memories behind a belief
  const ab = BELIEFS[id].about; return p.mem.filter(m => { const a = m.kind === 'solo' ? SOLO[m.act] : m.kind === 'social' ? SOCIAL[m.act] : m.kind === 'move' ? MOVES[m.act] : null; if (!a) return false; const q = m.me === 0 && a.qb ? a.qb : a.q || {}; for (const k in ab) if (ab[k] > 0 && (a.key === k || q[k.slice(2)])) return true; return false; }).sort((a, b) => b.worth * 1 - a.worth).slice(0, 3);
}
function renderHead() {
  const p = G.me, ids = identities(p), N = p.d.name, pr = pron(p), pj = PROJECTS[p.proj.id];
  const bs = Object.entries(p.b).filter(x => x[1].s > .05).sort((a, b) => (BELIEFS[a[0]].fact ? 1 : 0) - (BELIEFS[b[0]].fact ? 1 : 0) || b[1].s - a[1].s), pulls = Object.entries(p.tr).filter(([k, T]) => (k[0] === 'a' || k[0] === 'w') && !SOCIAL[k.slice(2)] && T.pull > .08 && T.n > 2 && k !== 'a:work').sort((a, b) => b[1].pull - a[1].pull).slice(0, 7);
  $('.sheet').innerHTML = `<h2>Inside ${N}’s head</h2><p class="lead">Six chemicals. The dotted ring is where each one feels right. What brings a petal closer to the ring is what ${pr[0]} want${p.d.g === 'n' ? '' : 's'}.</p>
  <div class="haloBig"><svg viewBox="-125 -125 250 235">${halo(feltAll(p), 100)}<g transform="translate(-82 -80) scale(.82)">${head(p.id, nv(p), { bust: false })}</g></svg><div class="six">${ORDER.map(c => `<div><i style="background:${COLS[c]}"></i><span><b>${CNAME[c]}</b>${stateWord(p, c)}</span></div>`).join('')}</div></div>
  <h3>What ${pr[0]} believe${p.d.g === 'n' ? '' : 's'}</h3>${bs.map(([id, b]) => { const mem = b.from === 'preset' ? [] : backing(p, id), moved = b.s - b.start; return `<details class="bel"><summary><span class="t">“${BELIEFS[id].t}”<small>${BELIEFS[id].fact ? 'a fact' : b.from === 'preset' ? (Math.abs(moved) > .08 ? (moved > 0 ? 'stronger than it was' : 'weaker than it was') : 'since long ago') : b.from === 'memory' ? `learned on day ${b.day}` : `came with being a ${IDENTITIES[b.ident].name}, day ${b.day}`}</small></span>${BELIEFS[id].fact ? '' : meter(b.s)}</summary>${mem.length ? `<ul>${mem.map(m => `<li>Day ${m.day + 1}: ${esc(memLine(p, m))}${m.who ? ', ' + G.w.by[m.who].d.name : ''}</li>`).join('')}</ul>` : `<ul><li>${b.from === 'preset' ? `${N} had this before you came.` : 'It follows from the rest.'}</li></ul>`}</details>`; }).join('')}
  <h3>Who that makes ${pr[1]}</h3><p class="lead">How much of each identity ${pr[0]} share${p.d.g === 'n' ? '' : 's'}.</p>${ids.slice(0, 4).map(x => `<div class="bel"><div class="hd"><span class="t">${cap(IDENTITIES[x.id].name)}<small>${Object.keys(IDENTITIES[x.id].has).filter(b => p.b[b]).map(b => '“' + BELIEFS[b].t + '”').join(' ') || 'nothing yet'}</small></span>${meter(x.a / .8)}</div></div>`).join('')}
  ${pulls.length ? `<h3>What pulls at ${pr[1]}</h3><div class="key"><span><i style="background:var(--hot)"></i>wants it</span><span><i style="background:#ffcf3a"></i>enjoys it</span></div>${pulls.map(([k, T]) => `<div class="pull"><span>${cap(keyName(k))}</span><span class="two">${meter(T.pull * 1.7)}${meter(T.worth * 1.6 + .1, 'like')}</span></div>`).join('')}` : ''}
  <h3>What ${pr[0]} ${p.d.g === 'n' ? 'are' : 'is'} trying to do</h3><div class="bel"><div class="hd"><span class="t">${cap(pj.t)}<small>${p.proj.done ? 'done on day ' + p.proj.done : p.job.on ? 'in progress' : 'in progress, and out of a job'} · ${Math.round(p.money)} in the bank</small></span>${meter(p.proj.p / 100)}</div></div>
  <h3>Diary</h3>${G.diary.length ? `<div>${G.diary.slice(-40).reverse().map(d => `<div class="bel"><small>Day ${dayOf(d.t) + 1}, ${clock(d.t)}</small><span class="t" style="font-size:17px">${esc(d.s)}</span></div>`).join('')}</div>` : '<p class="lead">Nothing worth writing down yet.</p>'}`;
}
const SEEN = ['heat', 'fight', 'fired', 'mile', 'slip', 'secret', 'photo', 'caught', 'threat'];
function renderPeople() {
  const p = G.me, l = G.w.people.filter(q => q !== p).map(q => ({ q, T: p.tr['w:' + q.id] })).sort((a, b) => (b.T.rel.reduce((s, x) => s + Math.abs(x), 0) + b.T.pull * 2) - (a.T.rel.reduce((s, x) => s + Math.abs(x), 0) + a.T.pull * 2));
  $('.sheet').innerHTML = `<h2>Other people</h2><p class="lead">There are no friends or enemies here, only what each person has done to ${p.d.name}’s chemistry so far. The petals show it.</p><div class="ppl">${l.map(({ q, T }) => { const mem = p.mem.filter(m => m.who === q.id).sort((a, b) => b.inten - a.inten).slice(0, 5).sort((a, b) => b.t - a.t), s = G.seenAt[q.id], v = T.rel.map(x => Math.max(-.7, Math.min(1, x * .75 - .45))); const facts = Object.values(G.w.events).filter(e => p.facts[e.id] && e.who.includes(q.id) && !e.who.includes(p.id) && !e.dull && SEEN.includes(e.kind)).slice(-3);
    return `<details class="per"><summary><span class="pc" style="background:${POSTER[q.id]}44"><svg viewBox="6 0 188 188"><g transform="translate(100 94)">${halo(v, 100, { ring: false })}</g>${head(q.id, G.xray ? nv(q) : mood([.1, .15, .1, .1, .1, .1], {}))}</svg></span><span><b>${q.d.name}</b>${p.d.spouse === q.id ? ' <small style="display:inline">married</small>' : ''}<small>${esc(relWords(p, q))}</small><small>${s && dayOf(s.t) === dayOf(G.w.t) ? `at ${placeName(s.at, p)}, ${clock(s.t)}` : q.d.job.title}</small></span></summary><ul>${mem.map(m => `<li>Day ${m.day + 1}: ${esc(memLine(p, m))}</li>`).join('') || '<li>Nothing that stuck.</li>'}${facts.map(e => `<li>Knows: ${esc(newsLine(e, G.w))}</li>`).join('')}${G.xray ? `<li>Inside: ${esc(xr(q))}</li>` : ''}</ul></details>`; }).join('')}</div>`;
}
const xr = q => { const b = Object.entries(q.b).filter(x => x[1].from !== 'preset').map(x => '“' + BELIEFS[x[0]].t + '”'), T = Object.entries(q.tr).filter(([k, t]) => k[0] === 'w' && t.pull > .2).sort((a, b) => b[1].pull - a[1].pull)[0]; return `${b.length ? 'has come to believe ' + b.join(', ') + '. ' : ''}${T ? 'Drawn most to ' + keyName(T[0]) + '.' : ''}`; };
function renderTown() {
  const p = G.me, w = G.w, t = w.t, all = rank(p, t, true), sheet = $('.sheet'), pins = Object.entries(TOWN_AT), here = p.at === 'home' ? homeOf(p) : p.at; const H = {};
  for (const id in G.seenAt) { const s = G.seenAt[id]; if (t - s.t < 5 && s.at === here && id !== p.id) (H[s.at] ||= []).push(id); } (H[here] ||= []).unshift(p.id);
  const sel = G.pin || 'here', sc = sheet.scrollTop;
  const busy = !G.on, list = (sel === 'here' ? all.filter(o => o.at === here || o.a.remote) : sel === 'home' ? all.filter(o => o.at === homeOf(p) && o.solo) : sel.startsWith('q:') ? all.filter(o => o.to?.id === sel.slice(2)) : all.filter(o => o.at === sel && o.solo)).sort((a, b) => (a.to ? 1 : 0) - (b.to ? 1 : 0) || b.v - a.v);
  const near = w.people.filter(q => q !== p && all.some(o => o.to === q));
  sheet.innerHTML = `<h2>${sel === 'here' ? 'What else?' : sel === 'home' ? 'Home' : sel.startsWith('q:') ? w.by[sel.slice(2)].d.name : cap(PLACES[sel].name)}</h2><p class="lead">${busy ? `${p.d.name} is in the middle of something. Pick now, and ${pron(p)[0]}’ll hear it at the next free moment.`.replace('they’ll', 'they’ll') : `Anything ${p.d.name} could physically do. ${cap(pron(p)[0])} may refuse.`}</p>
  <div class="map">${town(hourOf(t))}${pins.map(([k, [x, y]]) => `<button class="pin ${here === k ? 'here' : ''}" data-at="${k}" style="${pos(x, y)}">${PLACES[k].name.replace('the ', '').replace(/^./, c => c.toUpperCase())}</button>`).join('')}<button class="pin ${here === homeOf(p) ? 'here' : ''}" data-at="home" style="${pos(...HOME_AT)}">Home</button>${Object.entries(H).map(([k, ids]) => { const xy = TOWN_AT[k] || HOME_AT; return `<div class="heads" style="${pos(xy[0], xy[1] - 6)}">${ids.slice(0, 5).map(id => portrait(id, nv(w.by[id]))).join('')}</div>`; }).join('')}</div>
  <div class="bar near"><button class="ghost" data-at="here">Here</button>${near.slice(0, 12).map(q => `<button class="ghost" data-at="q:${q.id}">${q.d.name}</button>`).join('')}</div>
  <div>${list.map(o => optHtml(o, { list: all, tries: 0 }, false)).join('') || `<p class="lead" style="margin-top:14px">${sel !== 'here' && PLACES[sel]?.staff ? 'Staff only.' : 'Nothing to do there at this hour.'}</p>`}</div>`;
  sheet.scrollTop = sc; if (G.pin) $('.sheet > div:last-child')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
// the town picture is cropped like background-size: cover, anchored at the bottom
function pos(x, y) { const box = $('.map') || $('.sheet'), W = $('.sheet').clientWidth, HH = Math.min(innerHeight * .62, 560), s = Math.max(W / 400, HH / 600); void box; return `left:${(x - 200) * s + W / 2}px;top:${HH - (600 - y) * s}px`; }

// ================================================================= the end
function ending() {
  if (!G) return; clearTimeout(G.timer); closeModal(); save(); const w = G.w;
  if (!G.twin || G.twin.days !== w.days) { G.waitTwin = true; app.innerHTML = '<p id="boot">Working out the month without you…</p>'; if (worker) worker.postMessage({ job: 'twin', seed: G.seed, days: w.days }); else import('./engine.js').then(m => { G.twin = summary(m.simulate(G.seed, { days: w.days })); G.waitTwin = false; ending(); }); return; }
  cancelAnimationFrame(G.raf); const A = summary(w), B = G.twin, id = G.who, a = A.people[id], b = B.people[id], me = G.me, N = me.d.name, pr = pron(me), split = firstSplit(a, b);
  const nm = x => PEOPLE.find(p => p.id === x).name, art = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
  const gained = s => Object.entries(s.b).filter(x => x[1].from !== 'preset').map(x => x[0]), lost = s => Object.keys(me.d.b).filter(k => !s.b[k]);
  const bl = s => { const g = gained(s), l = lost(s), o = gained(s === a ? b : a); return [...g.map(k => o.includes(k) ? `“${BELIEFS[k].t}”` : `<b class="uq">“${BELIEFS[k].t}”</b>`), ...l.map(k => `No longer: “${BELIEFS[k].t}”`)].join('<br>') || 'Nothing new'; };
  const hb = s => { const g = grew(s); return g.length ? g.map(x => `${x.to.toFixed(1)} ${x.name} a day, up from ${x.from.toFixed(1)}`).join('<br>') : 'Nothing got out of hand'; };
  const love = (S) => { const m = {}; for (const e of S.events) if (e.kind === 'heat' && e.who.includes(id)) { const o = e.who.find(x => x !== id); m[o] = Math.max(m[o] || 0, e.heat); } const l = Object.entries(m).map(([k, v]) => `${nm(k)} (${v > .9 ? 'nights' : 'kisses'})`); return l.join(', ') || 'Nobody'; };
  const close = s => s.rel.slice(0, 3).filter(r => r.o > .25).map(r => nm(r.id)).join(', ') || 'Nobody';
  const who = s => { const x = s.ident[0]; return x.a > .3 ? cap(art(IDENTITIES[x.id].name)) : 'A bit of ' + art(IDENTITIES[x.id].name); };
  const same = JSON.stringify(a.log) === JSON.stringify(b.log);
  const facts = w.events.filter(e => !e.dull && !me.facts[e.id] && !e.who.includes(id) && SEEN.includes(e.kind) && (e.kind !== 'mile' || e.mile === 100)); const sm = new Map(); for (const e of facts) { const k = e.kind + e.who.slice().sort().join() + (e.kind === 'heat' ? '' : e.act || ''); const x = sm.get(k); if (!x) sm.set(k, { e, n: 1 }); else { x.n++; if (e.heat > x.e.heat) x.e = e; } } const secrets = [...sm.values()].sort((x, y) => y.e.weight - x.e.weight).slice(0, 9);
  // what the player changed in other people
  const rip = []; for (const q of PEOPLE) if (q.id !== id) { const x = A.people[q.id], y = B.people[q.id]; const gx = gained(x), gy = gained(y); const n1 = gx.filter(k => !gy.includes(k)), n2 = gy.filter(k => !gx.includes(k)); if (x.done && !y.done) rip.push([q.id, fill(DONE[q.project], w.by[q.id]), 'Without you: not yet.', 3]); else if (!x.done && y.done) rip.push([q.id, `${q.name} hasn’t managed to ${PROJECTS[q.project].t}.`, 'Without you, it was done by now.', 3]); if (x.job !== y.job) rip.push([q.id, x.job ? `${q.name} still has a job.` : `${q.name} lost the job.`, x.job ? 'Without you, it was gone.' : 'Without you, still employed.', 3]); const real = z => z.k !== 'a:scroll', h1 = grew(x).filter(real)[0], h2 = grew(y).filter(real)[0]; if (h1 && !h2) rip.push([q.id, `${q.name} is on ${h1.to.toFixed(1)} ${h1.name} a day.`, 'Without you, that never took hold.', 2.5]); if (!h1 && h2) rip.push([q.id, `${q.name} never got into the ${h2.to.toFixed(1)} ${h2.name} a day.`, 'Without you, it took hold.', 2.5]); if (n1.length) rip.push([q.id, `${q.name} now believes “${BELIEFS[n1[0]].t}”.`, 'Without you: never came to it.', 1.5]); else if (n2.length) rip.push([q.id, `${q.name} never came to believe “${BELIEFS[n2[0]].t}”.`, 'Without you, it happened.', 1.2]); }
  rip.sort((x, y) => y[3] - x[3]); const fs = l => `<span class="fs">${l.map(x => portrait(x, mood([.1, .1, .1, .1, .1, .1], {}))).join('')}</span>`;
  const face = s => `<svg viewBox="-14 -20 228 250"><g transform="translate(100 94)">${halo(s.felt, 100)}</g>${head(id, mood(s.felt, { sleep: .3 }, { gx: s === a ? 1 : -1 }))}</svg>`;
  app.innerHTML = `<div class="end"><div class="hero band"><div><h1>${N}, after ${w.days} days</h1><p>${same ? `You never changed anything ${pr[0]} did. This is ${pr[2]} own month, exactly as it would have been.` : `You pushed ${G.pushes} ${G.pushes === 1 ? 'time' : 'times'}. The two lives came apart on day ${split + 1}. The town ran twice from the same first morning, with the same luck, once without you.`}</p><div class="duoface"><div>With you${face(a)}</div><div>Without you${face(b)}</div></div></div></div>
  <div class="band"><div><h2>What changed</h2><div class="vs"><div class="hd">With you</div><div class="hd dim">Without you</div>${[['Who ' + pr[0] + (me.d.g === 'n' ? ' are' : ' is'), who(a), who(b)], ['What ' + pr[0] + ' came to believe', bl(a), bl(b)], ['Closest to', close(a), close(b)], [me.d.spouse ? 'Anyone besides ' + nm(me.d.spouse) : 'Romance', love(A), love(B)], [cap(PROJECTS[me.proj.id].t), a.done ? 'Done, day ' + a.done : Math.round(a.proj) + '% of the way', b.done ? 'Done, day ' + b.done : Math.round(b.proj) + '% of the way'], ['Habits', hb(a), hb(b)], ['Work and money', (a.job ? 'Employed' : 'Fired') + ', ' + a.money + ' saved', (b.job ? 'Employed' : 'Fired') + ', ' + b.money + ' saved']].map(r => `<div class="q">${r[0]}</div><div>${r[1]}</div><div class="dim">${r[2]}</div>`).join('')}</div></div></div>
  ${rip.length ? `<div class="band" style="background:var(--up)"><div><h2>What you did to other people</h2><p class="dim">You only ever spoke to ${N}. It travelled.</p><div style="margin-top:12px">${rip.slice(0, 6).map(r => `<div class="sec">${fs([r[0]])}<span>${esc(r[1])}<small>${esc(r[2])}</small></span></div>`).join('')}</div></div></div>` : ''}
  ${secrets.length ? `<div class="band"><div><h2>What ${N} never found out</h2><div style="margin-top:12px">${secrets.map(({ e, n }) => `<div class="sec">${fs(e.who)}<span>${esc(newsLine(e, w))}<small>Day ${dayOf(e.t) + 1}${n > 1 ? `, and ${n - 1} more ${n === 2 ? 'time' : 'times'}` : ''}</small></span></div>`).join('')}</div></div></div>` : ''}
  <div class="band"><div><h2>What ${N} will remember</h2><div style="margin-top:12px">${remembers(me).map(m => `<div class="sec">${m.who ? fs([m.who]) : '<span></span>'}<span>${esc(cap(memLine(me, m)))}${m.who && !['leak', 'hurt'].includes(m.kind) ? ', ' + nm(m.who) : ''}<small>Day ${m.day + 1}, ${esc(placeName(m.at === 'home' ? homeOf(me) : m.at, me))}</small></span></div>`).join('')}</div></div></div>
  <div class="band" style="background:var(--up)" id="many"><div><h2>How likely was this?</h2><p class="dim">The same ${N} in 12 other months, each with different luck and nobody pushing. This runs live on your device.</p><div id="mres"></div><button class="ghost" id="runmany" style="margin-top:14px">Run 12 other months</button></div></div>
  <div class="band"><div><button class="solid" id="more">Live 14 more days</button><button class="ghost" id="same" style="margin-top:10px">Be someone else in this town</button><button class="ghost" id="other" style="margin-top:10px">Go to another town</button></div></div></div>`;
  app.onclick = e => { const b2 = e.target.closest('button'); if (!b2) return; if (b2.id === 'more') { layout(); G.bg = ''; G.many = null; twin(G.w.days + 14); return handle(G.gen.next(14)); } if (b2.id === 'same') { const s = G.seed; store.del(); return choose(s); } if (b2.id === 'other') { store.del(); return choose(); } if (b2.id === 'runmany') { b2.remove(); G.many = []; G.mine = { gained: gained(a), lost: lost(a), grew: grew(a).map(x => x.k), done: !!a.done, love: [...new Set(A.events.filter(x => x.kind === 'heat' && x.heat > .5 && x.who.includes(id)).map(x => x.who.find(y => y !== id)))] }; $('#mres').innerHTML = '<p style="margin-top:12px">Living month 1 of 24…</p>'; runMany(id); } };
}
const remembers = p => { const out = [], seen = new Set(); for (const m of p.mem.slice().sort((a, b) => b.inten - a.inten)) { const k = m.kind + (m.act || '') + (m.who || ''); if (seen.has(k) || !memLine(p, m) || seen.has('n' + m.who) && m.who && out.filter(x => x.who === m.who).length > 1) continue; seen.add(k); seen.add('n' + m.who); out.push(m); if (out.length >= 6) break; } return out.sort((a, b) => a.t - b.t); };
const HAB = { 'a:coffee': 'A coffee habit took hold', 'a:drink': 'A drinking habit took hold', 'a:slots': 'The slot machine took hold', 'a:scroll': 'The phone took hold', 'a:smoke': 'Smoking took hold', 'a:weed': 'Weed took hold', 'a:line': 'Lines took hold', 'a:pill': 'Pills took hold', 'a:swipe': 'The app took hold' };
const MANY = 12;
function runMany(who) { // on a worker where there is one, otherwise a month at a time here
  if (worker) return worker.postMessage({ job: 'many', seed: G.seed + 1, days: 28, who, n: MANY });
  const g = G; let i = 0; const step = () => { if (G !== g) return; if (i >= MANY) return manyIn({ over: true }); manyIn({ m: oneMonth(simulate((g.seed + 1) * 1000 + ++i, { days: 28 }), who) }); setTimeout(step, 30); }; setTimeout(step, 30);
}
function manyIn(d) {
  if (!G.many) return; if (!d.over) G.many.push(d.m); const M = G.many, n = M.length, me = G.mine, box = $('#mres'); if (!box || !n) return; const c = {}; const inc = (k, y) => { c[k] ||= { n: 0, y }; c[k].n++; };
  for (const m of M) { for (const g of m.grew) inc(HAB[g], me.grew.includes(g)); for (const b of m.gained) inc(`Came to believe “${BELIEFS[b].t}”`, me.gained.includes(b)); for (const b of m.lost) inc(`Stopped believing “${BELIEFS[b].t}”`, me.lost.includes(b)); for (const l of m.love) inc(`Kissed ${PEOPLE.find(p => p.id === l).name}`, me.love.includes(l)); if (m.done) inc(cap(PROJECTS[G.me.proj.id].t), me.done); if (!m.employed) inc('Lost the job', !G.me.job.on); }
  const add = (k, on) => { if (on && !c[k]) c[k] = { n: 0, y: true }; }; for (const g of me.grew) add(HAB[g], 1); for (const b of me.gained) add(`Came to believe “${BELIEFS[b].t}”`, 1); for (const l of me.love) add(`Kissed ${PEOPLE.find(p => p.id === l).name}`, 1); if (me.done) add(cap(PROJECTS[G.me.proj.id].t), 1);
  box.innerHTML = `<p class="dim" style="margin:12px 0 8px">${d.over ? 'Yellow: it also happened in your month.' : `Living month ${Math.min(MANY, n + 1)} of ${MANY}…`}</p>` + Object.entries(c).sort((a, b) => (b[1].y ? 1 : 0) - (a[1].y ? 1 : 0) || b[1].n - a[1].n).slice(0, 14).map(([k, v]) => `<div class="freq ${v.y ? 'you' : ''}">${esc(k)}<span>${v.n} of ${n}</span>${meter(v.n / n)}</div>`).join('');
}

window.__m = { get G() { return G; }, start, choose, ending };
void alignment; void brake; void whyOne; void TPD;
choose();
