eval_dois;
const [A, B] = await osDois(); log("juntos");
await fotoDe(A, "dois-a"); await fotoDe(B, "dois-b"); let a = await est(A), b = await est(B); log(JSON.stringify(a)); log(JSON.stringify(b));
await espera(6000); [a, b] = await Promise.all([est(A), est(B)]); confere("relógio anda igual", b.min > 485 && Math.abs(a.min - b.min) < 3, a.min + " " + b.min);
// B manda, A obedece
await B.evaluate(() => { casinha.vida.aplicar({ t: "ir", p: "caca", x: 6, z: 10.5 }); }); confere("ordem do convidado chega", await ate(() => A.evaluate(() => { const p = casinha.vida.de.get("caca"); return p.s.fila.some(a => a.a === "ir") || Math.hypot(p.x - 6, p.z - 10.5) < 1; }), 5));
await B.click(".vels button:first-child"); confere("B pausa, A para", await ate(async () => (await est(A)).vel === 0, 4)); await A.click(".vels button:nth-child(3)"); confere("A acelera, B vê", await ate(async () => (await est(B)).vel === 2, 4));
await A.evaluate(() => casinha.tela.o.escolhe("bento")); confere("B vê quem A comanda", await ate(() => B.evaluate(() => casinha.dois.deles === "bento" && casinha.efeitos.outro === "bento" && !!document.querySelector(".retrato.deles")), 5));
// A sai: B assume
const antes = await est(B); await A.close(); confere("B assume quando A fecha", await ate(async () => (await est(B)).papel === "dono", 10)); await espera(3000); const dep = await est(B); confere("o tempo segue com B", dep.min > antes.min + 1, antes.min + " " + dep.min); log(await B.evaluate(() => document.getElementById("dois").textContent));
fimDois();
