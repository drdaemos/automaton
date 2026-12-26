#!/bin/sh
# switch one general rule off at a time and count the same outcomes over 48 months
for m in "" noOpponent noPull noDistill noIdentity noBrake; do echo "== ${m:-all rules on}"; sh lab/table.sh $m | grep -v "^months\|^beliefs" >/dev/null; cat /tmp/t$m?00 | node lab/table.mjs --sum | tail -2; done
