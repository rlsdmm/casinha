#!/bin/bash
# tudo.sh [rua|uso|obra|semtela|tudo|nomes de testes separados por espaço]   roda a bateria, J de cada vez (padrão 4), e só conta o que falhou
cd "$(dirname "$0")" || exit 2; export S=saidas; mkdir -p $S; P="${*:-tudo}"; J=${J:-4}; V=$(grep -o 'jogo.js?v=[0-9]*' "${ROOT:-..}/3d/index.html" | grep -o '[0-9]*$')
velhos=$(grep -l '/3d/js/[a-z0-9]*\.js?v=\|\.js?v=' *.js *.mjs 2>/dev/null | xargs grep -L "?v=$V" | grep -v '^_\|^noar'); [ -n "$velhos" ] && sed -i -E "s/\.js\?v=[0-9]+/.js?v=$V/g" $velhos
um(){ IFS='|' read -r parte nome arq base arg cel env <<< "$1"; local t0=$SECONDS f=$S/$nome.txt r=0
  if [ "$base" = node ]; then timeout 100 node "$arq" $arg > $f 2>&1; r=$?; grep -qF -- "$env" $f || { echo "FALHOU: não achei \"$env\" na saída" >> $f; r=1; }
  else case $base in viz) cat base-viz.js $arq.js > _b-$nome.js;; obra) python3 -c "import sys;a=open(sys.argv[1]).read();print(a.replace('eval_base;',open('base-obra.js').read()))" $arq.js > _b-$nome.js;; *) cp $arq.js _b-$nome.js;; esac
    ( [ "$cel" = 1 ] && export CEL=1; [ -n "$env" ] && export "$env"; PRE=b-$nome- LIM=${LIM:-110000} timeout 140 node t3.js _b-$nome.js $arg > $f 2>&1 ); r=$?; grep -q '^erros: 0' $f || r=1; fi
  if [ $r = 0 ] && ! grep -q '^FALHA\|FALHOU\|TEMPO ESGOTADO' $f; then echo "ok $nome $((SECONDS-t0))s" >> $S/_placar; else echo "ruim $nome $((SECONDS-t0))s" >> $S/_placar; fi; }
export -f um; : > $S/_placar; T0=$SECONDS; if [ "$P" = tudo ]; then L=$(cat bateria.txt); else L=$(for a in $P; do grep "^$a|" bateria.txt; grep "^[a-z]*|$a|" bateria.txt; done); fi
printf '%s\n' "$L" | xargs -d '\n' -P $J -I{} bash -c 'um "$1"' _ {}
echo "$P: $(grep -c '^ok' $S/_placar) passaram, $(grep -c '^ruim' $S/_placar) falharam, $((SECONDS-T0))s"
for n in $(grep '^ruim' $S/_placar | cut -d' ' -f2); do echo "--- $n (saída inteira em $PWD/$S/$n.txt)"; grep -A2 '^FALHA\|FALHOU\|TEMPO ESGOTADO\|^erros: [1-9]' $S/$n.txt | cut -c1-300 | head -8; done; ! grep -q '^ruim' $S/_placar
