#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
python3 production.py
python3 qa/validate_glbs.py
python3 qa/stride_loops.py
for test in smoke.cjs verify-*.cjs; do
    echo "$test"
    node "$test"
done
node qa/web.cjs
