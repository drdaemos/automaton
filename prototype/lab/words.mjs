// every list of lines needs one that always fits
import { L, ENDS } from '../js/lines.js';
for (const id in L) for (const k of ['y', 'n']) if (L[id][k].length && !L[id][k].some(x => typeof x === 'string')) console.log('only conditional:', id, k);
for (const k in ENDS) if (!ENDS[k].some(x => typeof x === 'string')) console.log('only conditional end:', k);
