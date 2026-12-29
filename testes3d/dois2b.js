eval_dois;
const [A, B] = await osDois();
const srvFam = p => p.evaluate(async () => { const f = (await casinha.dois.R.child("familia").once("value")).val(); return { v: f.v, min: +JSON.parse(f.t).min.toFixed(1), por: f.por.slice(-4) }; });
const tudo = p => p.evaluate(() => { const v = casinha.vida, d = casinha.dois; return { papel: d.papel, pronto: d.pronto, min: +v.e.min.toFixed(1), vel: v.e.vel, trav: v.travado, sei: d.sei, sit: document.getElementById("dois").textContent }; });
// dono cai por 20 s (saída limpa do servidor)
await espera(9000); log("srv antes", JSON.stringify(await srvFam(B)), JSON.stringify(await tudo(A)));
let t0 = Date.now(); await A.evaluate(() => casinha.dois.F.db.goOffline());
confere("B assume", await ate(async () => (await tudo(B)).papel === "dono", 12)); log("assumiu em", (Date.now() - t0) / 1000);
await B.click(".vels button:nth-child(3)"); await espera(18000);
let a = await tudo(A), b = await tudo(B); log("A off", JSON.stringify(a)); log("B", JSON.stringify(b));
confere("A sem rede: parado", a.trav && a.min < b.min, a.min + " " + b.min);
// B pausa e o jogo dele grava
await B.click(".vels button:first-child"); await espera(9500); const antes = await srvFam(B); b = await tudo(B); log("srv antes de A voltar", JSON.stringify(antes), JSON.stringify(b));
await A.evaluate(() => casinha.dois.F.db.goOnline()); await espera(4000);
const depois = await srvFam(B); a = await tudo(A); b = await tudo(B); log("srv depois", JSON.stringify(depois)); log(JSON.stringify(a)); log(JSON.stringify(b));
confere("um dono só depois da volta", [a, b].filter(x => x.papel === "dono").length === 1, a.papel + " " + b.papel);
confere("iguais depois da volta", Math.abs(a.min - b.min) < 3 && a.vel === b.vel, a.min + " " + b.min);
confere("versão guardada no servidor não anda pra trás", depois.v >= antes.v && depois.min >= antes.min - 1, JSON.stringify([antes, depois]));
// os dois fecham (B primeiro, A junto) e um aparelho novo entra pelo link
await espera(9000); const fim = await srvFam(B); log("srv 9 s depois", JSON.stringify(fim)); const link = B.url(); await A.close(); await B.close();
const C = await novoAparelho("C"); await C.goto(link); await C.fill("#junto input", "Novo"); await C.click("#junto .cheio"); await vivo(C); await papel(C, "dono"); const c = await tudo(C); log("C abriu em", JSON.stringify(c));
confere("quem entra depois vê o progresso mais novo", c.min >= b.min - 2, c.min + " esperado " + b.min);
fimDois();
