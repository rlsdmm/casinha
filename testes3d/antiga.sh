#!/bin/bash
# antiga.sh [commit]   roda antiga18.js: joga na versão que está no ar (origin/main, ou o commit dado), guarda, e abre a mesma família na versão de agora
cd "$(dirname "$0")" || exit 1; rm -rf velha && mkdir velha && git -C .. archive "${1:-origin/main}" 3d | tar x -C velha || exit 1
(cd velha && exec python3 -m http.server 8794 --bind 127.0.0.1 > /dev/null 2>&1) & P=$!; sleep 1; LIM=100000 node t3.js antiga18.js 900 600; R=$?; kill $P; rm -rf velha; exit $R
