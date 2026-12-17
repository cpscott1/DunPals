#!/bin/zsh
cd "${0:A:h}" || exit 1
url=http://127.0.0.1:8765/DunPals.html
if curl -fsSI "$url" >/dev/null 2>&1; then
 open "$url"
else
 (for i in {1..30}; do
   if curl -fsSI "$url" >/dev/null 2>&1; then open "$url"; break; fi
   sleep .2
 done) &
 python3 music/serve.py
fi
