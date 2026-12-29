eval_dois;
// engasgo mudo: o websocket do dono fica aberto e os pacotes ficam presos (entregues depois, em ordem, como no TCP)
let mudo = false; const nc = browser.newContext.bind(browser); let primeiro = true;
browser.newContext = async o => { const c = await nc(o); if (primeiro){ primeiro = false; await c.routeWebSocket(/9123/, ws => { const s = ws.connectToServer(); const fila = []; const passa = (f, m) => { if (mudo || fila.length) fila.push([f, m]); else f(m); }; ws.onMessage(m => passa(x => s.send(x), m)); s.onMessage(m => passa(x => ws.send(x), m)); setInterval(() => { while (!mudo && fila.length){ const [f, x] = fila.shift(); f(x); } }, 50); }); } return c; };
const [A, B] = await osDois();
const tudo = p => p.evaluate(() => { const v = casinha.vida, d = casinha.dois; return { papel: d.papel, min: +v.e.min.toFixed(1), vel: v.e.vel, trav: v.travado, sit: document.getElementById("dois").textContent, lig: d.lig }; });
await B.evaluate(() => { window.tentou = []; const d = casinha.dois, f = d.tenta.bind(d); d.tenta = x => { window.tentou.push([x && x.slice(-4), Math.round(performance.now() - d.ouviu)]); return f(x); }; });
await espera(3000); mudo = true; const t0 = Date.now();
confere("B assume com o dono mudo", await ate(async () => (await tudo(B)).papel === "dono", 16)); const s = (Date.now() - t0) / 1000; confere("em 6 a 12 s", s > 5.5 && s < 12, s); log("assumiu em", s, JSON.stringify(await B.evaluate(() => window.tentou)));
await espera(8000); log("A mudo", JSON.stringify(await tudo(A))); log("B", JSON.stringify(await tudo(B)));
mudo = false; await espera(6000); let a = await tudo(A), b = await tudo(B); log(JSON.stringify(a)); log(JSON.stringify(b));
confere("um dono só", [a, b].filter(x => x.papel === "dono").length === 1, a.papel + " " + b.papel); confere("iguais", Math.abs(a.min - b.min) < 3 && a.vel === b.vel, a.min + " " + b.min); confere("ninguém travado", !a.trav && !b.trav);
fimDois();
