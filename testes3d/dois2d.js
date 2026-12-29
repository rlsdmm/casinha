eval_dois;
const [A, B] = await osDois(); await B.evaluate(() => { const d = casinha.dois, f = d.tenta.bind(d); window.tentou = []; d.tenta = x => { if (x) window.tentou.push(Math.round(performance.now() - d.ouviu)); if (x) window.roubo = true; return f(x); }; });
let roubos = 0;
for (let i = 0; i < 4; i++){
  const dono = await A.evaluate(() => casinha.dois.papel) === "dono" ? A : B; if (dono !== A){ log("a vez já mudou de mão"); break; }
  await B.evaluate(() => { window.roubo = false; casinha.dois.F.db.goOffline(); }); await espera(9000); await B.evaluate(() => casinha.dois.F.db.goOnline()); await espera(3500);
  const pa = await A.evaluate(() => casinha.dois.papel), pb = await B.evaluate(() => casinha.dois && casinha.dois.papel), r = await B.evaluate(() => window.roubo); log("volta " + (i + 1) + ": A=" + pa + " B=" + pb + " tentou tomar=" + r); if (r) roubos++;
}
confere("convidado que volta não toma a vez", roubos === 0, roubos);
fimDois();
