#!/bin/sh
# switch one general rule off at a time and count the same outcomes
cd "$(dirname "$0")"; n=${1:-5}
i=0; for m in '{}' '{"noOpponent":1}' '{"noPull":1}' '{"noDistill":1}' '{"noIdentity":1}' '{"noBrake":1}'; do (node batch.mjs $n "$m" 1 json > /tmp/a$i.json) & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
node -e 'const N=["all rules on","no body adaptation","no wanting (dopamine pull)","no memory to belief","no identity pull","no inhibition"];const K=["hooked a:drink","hooked a:coffee","hooked a:slots","hooked a:scroll","beliefs gained","bed pairs/seed","pairs/seed","betrayal acts","belief letGo","slip"];console.log("rule".padEnd(28)+K.join(" | "));for(let i=0;i<6;i++){const r=JSON.parse(require("fs").readFileSync("/tmp/a"+i+".json"));console.log(N[i].padEnd(28)+K.map(k=>((r.S[k]||0)/(/seed|gained/.test(k)?1:r.N)).toFixed(2).padStart(k.length)).join(" | "))}'
