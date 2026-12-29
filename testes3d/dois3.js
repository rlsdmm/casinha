eval_dois;
let [A, B, link] = await osDois();
const esc = (p, h) => p.evaluate(h => { Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => h ? "hidden" : "visible" }); document.dispatchEvent(new Event("visibilitychange")); }, h);
const tudo = p => p.evaluate(() => { const v = casinha.vida, d = casinha.dois; return { papel: d.papel, min: +v.e.min.toFixed(1), vel: v.e.vel, trav: v.travado }; });
const assenta = async t => { const ok = await ate(async () => { try { const [a, b] = [await tudo(A), await tudo(B)]; return [a, b].filter(x => x.papel === "dono").length === 1 && [a, b].filter(x => x.papel === "convidado").length === 1 && Math.abs(a.min - b.min) < 3 && !a.trav && !b.trav; } catch (e){ return false; } }, 14); confere(t, ok, JSON.stringify([await tudo(A).catch(String), await tudo(B).catch(String)])); };
const vel3 = p => p.evaluate(() => casinha.vida.aplicar({ t: "vel", v: 3 }));
const recarregou = async p => !(await p.evaluate(() => window.marca).catch(() => 0));
const marca = async () => { for (const p of [A, B]) await p.evaluate(() => window.marca = 1); };
await espera(2000);
// dono esconde
await esc(A, true); confere("esconde dono: B assume", await ate(async () => (await tudo(B)).papel === "dono", 6)); await esc(A, false); await assenta("dono volta");
// convidado (agora A) esconde
await esc(A, true); await espera(1500); confere("convidado escondido não mexe na vez", (await tudo(B)).papel === "dono"); await esc(A, false); await assenta("convidado volta");
// os dois, volta na mesma ordem (dono primeiro escondido volta primeiro)
for (const [nome, o1, o2] of [["dono volta primeiro", "d", "c"], ["convidado volta primeiro", "c", "d"]]){
  await assenta("antes de " + nome); const dono = (await tudo(A)).papel === "dono" ? A : B, conv = dono === A ? B : A; const q = { d: dono, c: conv };
  await vel3(dono); await espera(1500); await marca(); const antes = await tudo(dono); await esc(dono, true); await esc(conv, true); await espera(3000); const p1 = await tudo(dono), p2 = await tudo(conv); await espera(2000); confere(nome + ": tempo parado com os dois escondidos", (await tudo(dono)).min === p1.min && (await tudo(conv)).min === p2.min);
  await esc(q[o1], false); await espera(4000); await esc(q[o2], false); await espera(1000); await assenta(nome); log(nome, "antes", antes.min, "depois", (await tudo(A)).min, "recarregou o 1º?", await recarregou(q[o1]), "o 2º?", await recarregou(q[o2])); confere(nome + ": nada se perde", (await tudo(A)).min >= antes.min - 1);
}
fimDois();
