import { simulate } from '../js/engine.js';
const n={},v={},pick={},alone=[0,0];
for(let s=1;s<=4;s++) simulate(s,{on:e=>{ if(e.type!=='did'&&e.type!=='social')return; for(const o of e.info.list){n[o.id]=(n[o.id]||0)+1;v[o.id]=Math.max(v[o.id]??-9,o.v);} alone[e.others?.length||e.q?1:0]++; const k=e.o.id+(e.type==='social'?(e.yes?'+':'-'):'');pick[k]=(pick[k]||0)+1; }});
console.log(Object.keys(n).map(k=>k+' seen '+n[k]+' max '+v[k].toFixed(2)+' picked '+(pick[k]||((pick[k+'+']||0)+'/'+(pick[k+'-']||0)))).join('\n'),alone);
