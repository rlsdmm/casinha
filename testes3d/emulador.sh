#!/bin/bash
# emulador.sh   baixa (só na primeira vez) e liga em 127.0.0.1:9123 o emulador oficial do Firebase, usado pelos testes a dois. O banco de verdade nunca é tocado
cd "$(dirname "$0")" && mkdir -p emu && cd emu || exit 1
curl -s -m 3 --noproxy '*' "http://127.0.0.1:9123/.json?ns=x&shallow=true" > /dev/null && { echo "já está ligado"; exit 0; }
[ -s db.jar ] || curl -sSfL -o db.jar https://storage.googleapis.com/firebase-preview-drop/emulator/firebase-database-emulator-v4.11.2.jar || { rm -f db.jar; exit 1; }
[ -s package/firebase-database-compat.js ] || { curl -sSfL -o f.tgz https://registry.npmjs.org/firebase/-/firebase-10.12.2.tgz && tar xzf f.tgz package/firebase-app-compat.js package/firebase-database-compat.js && rm f.tgz; } || exit 1
nohup java -jar db.jar --host 127.0.0.1 --port 9123 > emu.log 2>&1 & echo $! > emu.pid
for i in $(seq 1 40); do curl -s -m 2 --noproxy '*' "http://127.0.0.1:9123/.json?ns=x&shallow=true" > /dev/null && { echo "ligado"; exit 0; }; sleep .5; done; echo "não ligou, veja emu/emu.log"; exit 1
