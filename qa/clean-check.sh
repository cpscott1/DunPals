#!/bin/bash
# Test the real current build: clean copy of the worktree, no cached results. Prints the build's md5.
set -u; W=$(cd "$(dirname "$0")/.." && pwd); T=${TMPDIR:-/tmp}/dunpals-check; rm -rf $T ; mkdir -p $T; cd $W; git ls-files -z | tar --null -T - -cf - | tar -xf - -C $T
cd $T; [ "$(md5sum <DunPals.html)" = "$(md5sum <$W/DunPals.html)" ] || { echo STALE; exit 1; }
echo "build $(md5sum <DunPals.html | cut -c1-8)"; python3 production.py >$T/production.log 2>&1 && echo "ok production.py" || { echo "FAIL production.py"; tail -5 $T/production.log; }
n=0;f=0; for t in smoke.cjs verify-*.cjs check-wing-fit.cjs; do node $t >$t.log 2>&1 && n=$((n+1)) || { f=$((f+1)); echo "FAIL $t"; grep -v '^ *at node\|^$\|^Node' $t.log | head -${LINES_:-9} | cut -c1-260; }; done; echo "passed $n failed $f"
