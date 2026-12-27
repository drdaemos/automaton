// read scenes of one person as text: node lab/readscene.mjs seed who [minBeats] [max]
import { makeWorld, run, dayOf } from '../js/engine.js'; import * as T from '../js/text.js';
const [seed = '1', who = 'nadia', min = '6', max = '6'] = process.argv.slice(2), w = makeWorld(+seed, { days: 28 }), me = w.by[who], g = run(w, who); let r = g.next(), buf = null, n = 0;
while (!r.done && n < +max) { const e = r.value; let c = null; if (e.type === 'end') break;
  if (e.type === 'move') { buf ||= { s: e.s, l: ['   (' + T.whereLine(e.s, me) + ')'] }; const v = e.view; buf.l.push(`  ${T.clock(w.t + e.min / 15)} [n${v.near.toFixed(1)} h${v.heat.toFixed(1)} t${v.tense.toFixed(1)} d${v.depth.toFixed(1)}] ${T.tellMove(e, me)}${T.insideMove(e, me) ? '  // ' + T.insideMove(e, me) : ''}`); const q = e.p === me ? e.q : e.p; if (e.s.n % 5 === 0) buf.l.push('        ~ ' + T.tellClue(q, e.s, me)); }
  else if (e.type === 'sceneEnd') { if (buf && buf.s.n >= +min && (!process.argv[6] || buf.s.x)) { n++; console.log(`\n== day ${dayOf(w.t) + 1} ${e.s.a.d.name}+${e.s.b.d.name} at ${e.s.places.join('>')} by ${e.s.open}, ${e.s.n} beats: ${T.sceneShort(e.s, me)}`); console.log(buf.l.join('\n')); console.log('  END ' + T.tellEnd(e)); } buf = null; }
  else if (e.type === 'did' && e.note?.awake && +min > 9) console.log('AWAKE ' + T.tell(e)); else if (e.type === 'night' && e.dream && +min > 9) console.log('DREAM ' + T.dreamLine(me, e.dream)); else if (e.type === 'wake' && +min > 9) { const z = T.afterLine(me, e.after, e.with); if (z) console.log('MORNING ' + z); }
  r = g.next(c); }
