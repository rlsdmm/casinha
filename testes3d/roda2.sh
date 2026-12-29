#!/bin/bash
# roda2.sh dois1 dois2 ...  testes a dois (eval_dois;), até 2 por vez (cada um abre 2 navegadores). Precisa do emulador ligado em 9123
cd "$(dirname "$0")"; curl -s -m 3 --noproxy '*' "http://127.0.0.1:9123/.json?ns=x&shallow=true" > /dev/null || { echo "o emulador não está ligado: rode ./emulador.sh"; exit 2; }
um(){ cat base-dois.js > _d-$1.js; grep -v '^eval_dois;' $1.js >> _d-$1.js; PRE=$1- LIM=${LIM:-110000} timeout 130 node t3.js _d-$1.js > saidas/$1.txt 2>&1; }; export -f um
printf '%s\n' "$@" | xargs -P ${J:-2} -I{} bash -c 'um {}'; for n in "$@"; do echo "== $n"; cut -c1-1500 saidas/$n.txt; done
