#!/bin/sh
# 48 months on four cores: sh lab/table.sh [mod]
for s in 100 200 300 400; do node lab/table.mjs $s 12 $1 > /tmp/t$1$s & done; wait; cat /tmp/t$1?00 | node lab/table.mjs --sum
