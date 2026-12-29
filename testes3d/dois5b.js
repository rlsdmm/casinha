eval_dois;
// o dono fecha a aba (ou sai pela janela): o outro tem que assumir na hora, não depois de 7 s
const [A, B, link] = await osDois(); await espera(1500);
const idA = await A.evaluate(() => casinha.dois.eu);
await A.evaluate(() => { localStorage.setItem("t-log", "[]"); const d = casinha.dois, f = d.tenta.bind(d); d.tenta = x => { const l = JSON.parse(localStorage.getItem("t-log")); l.push({ tenta: x, fora: d.fora, hidden: document.hidden }); localStorage.setItem("t-log", JSON.stringify(l)); return f(x); }; });
let t0 = Date.now(); await A.close({ runBeforeUnload: true }); await espera(1500);
const v = await B.evaluate(async () => (await casinha.dois.R.child("vez").once("value")).val());
confere("1,5 s depois de fechar, a vez não é de quem saiu", !v || v.id !== idA, JSON.stringify(v));
await ate(() => B.evaluate(() => casinha.dois.papel === "dono"), 14); log("B assumiu em", (Date.now() - t0) / 1000, "s"); confere("B assume em menos de 4 s", (Date.now() - t0) < 4000);
const p = await A.context().newPage(); await p.goto(url + "/3d/estilo.css"); log("no aparelho que fechou, tenta():", await p.evaluate(() => localStorage.getItem("t-log")));
fimDois();
