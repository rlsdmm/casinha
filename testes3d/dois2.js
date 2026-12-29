eval_dois;
const [A, B] = await osDois();
const srvFam = p => p.evaluate(async () => { const f = (await casinha.dois.R.child("familia").once("value")).val(); return { v: f.v, min: JSON.parse(f.t).min, por: f.por }; });
const tudo = p => p.evaluate(() => { const v = casinha.vida, d = casinha.dois; return { papel: d.papel, pronto: d.pronto, min: v.e.min, vel: v.e.vel, trav: v.travado, marca: window.marca || 0, sit: document.getElementById("dois").textContent, nec: v.gente.map(g => Object.values(g.nec).map(Math.round)), pos: v.gente.map(g => [+g.x.toFixed(1), +g.z.toFixed(1)]) }; });
const iguais = async t => { const [a, b] = await Promise.all([tudo(A), tudo(B)]); const donos = [a, b].filter(x => x.papel === "dono").length; const dn = Math.max(...a.nec.flatMap((l, i) => l.map((n, j) => Math.abs(n - b.nec[i][j])))), dp = Math.max(...a.pos.map((q, i) => Math.hypot(q[0] - b.pos[i][0], q[1] - b.pos[i][1])));
  confere(t + ": um dono só", donos === 1, a.papel + " " + b.papel); confere(t + ": iguais", Math.abs(a.min - b.min) < 3 && a.vel === b.vel && dn <= 6 && dp < 2, JSON.stringify([a.min, b.min, a.vel, b.vel, dn, dp])); confere(t + ": ninguém travado", !a.trav && !b.trav, a.trav + " " + b.trav); };
await espera(3000); await iguais("começo");
// cai o convidado por 10 s
await A.evaluate(() => window.marca = 1); await B.evaluate(() => window.marca = 1);
await B.evaluate(() => { const d = casinha.dois, f = d.tenta.bind(d); d.tenta = x => { window.tentou = { antigo: x && x.slice(-4), lig: d.lig, semSinalHa: Math.round(performance.now() - d.ouviu) }; const real = d.ouviu; return f(x); }; const p = d.passo.bind(d); d.passo = dt => { window.ouviuAntes = Math.round(performance.now() - d.ouviu); return p(dt); }; d.F.db.goOffline(); }); await espera(6000); let b1 = await tudo(B); await espera(4000); let b2 = await tudo(B), a = await tudo(A);
confere("convidado sem rede: tempo parado nele", b2.min - b1.min < .5 && b2.sit === "Sem internet", JSON.stringify([b1.min, b2.min, b2.sit])); confere("dono segue sozinho", a.papel === "dono" && a.min > b2.min + 3, a.papel + " " + a.min + " " + b2.min);
await B.evaluate(() => casinha.dois.F.db.goOnline()); await espera(7000);
a = await tudo(A); const b3 = await tudo(B).catch(e => ({ erro: String(e) }));
log("depois da volta do convidado", a.papel, b3.papel, "marcaB=" + b3.marca, "tenta:", JSON.stringify(await B.evaluate(() => window.tentou || null)), "quadro antes:", await B.evaluate(() => window.ouviuAntes));
confere("convidado voltando não recarrega a página", b3.marca === 1, JSON.stringify(b3.marca)); confere("convidado voltando não toma a vez do dono", a.papel === "dono", a.papel + "/" + b3.papel);
await vivo(B); await ate(async () => { const x = await tudo(B); return x.pronto || x.papel === "dono"; }, 20); await espera(9000); await iguais("depois do convidado");
fimDois();
