eval_dois;
const [A, B] = await osDois({ w: 700, h: 500 }, { w: 1000, h: 650 }); await espera(1000);
await A.evaluate(() => { const v = casinha.vida; v.aplicar({ t: "dinheiro", v: true, g: 9000 }); v.aplicar({ t: "apuros", v: 0 }); v.e.semclima = 1; v.e.min = 600; for (const p of v.nossos()){ v.largaTudo(p); for (const n in p.nec) p.nec[n] = 85; } }); await espera(1500);
const la = (p, c) => p.waitForFunction(c => { const o = casinha.vida.e.onde; return (o ? o.casa : "") === c && !(casinha.bairro && casinha.bairro.on); }, c, { timeout: 40000 });
await B.evaluate(() => casinha.vida.aplicar({ t: "viajar", casa: "praia", quem: casinha.vida.e.fam, dias: 3 })); await Promise.all([la(A, "praia"), la(B, "praia")]); await espera(2000);
const S = p => p.evaluate(() => { const v = casinha.vida; return { casa: v.e.onde && v.e.onde.casa, din: Math.round(v.saldo), gente: v.gente.filter(g => v.e.fam.includes(g.id)).map(g => g.id).sort().join(), placa: document.getElementById("lugar").textContent, papel: casinha.dois.papel }; });
let a = await S(A), b = await S(B); log(JSON.stringify([a, b])); confere("os dois na praia", a.casa === "praia" && b.casa === "praia" && a.din === b.din && a.gente === b.gente && b.placa.length > 3); await B.screenshot({ path: __dir + "/fotos/feriasdois.png" });
await A.close(); await B.waitForFunction(() => casinha.dois.papel === "dono", null, { timeout: 30000 }); await espera(1200); b = await S(B); confere("assumiu na praia", b.casa === "praia"); await B.evaluate(() => casinha.vida.aplicar({ t: "voltar" })); await la(B, ""); b = await S(B); confere("voltou pra casa", !b.casa && b.gente.split(",").length === 3, JSON.stringify(b));
fimDois();
