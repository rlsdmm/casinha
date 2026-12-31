// o banho visto dos dois aparelhos: de espuma nos dois, e vestido de novo nos dois
eval_dois;
let [A, B] = await osDois({}, { w: 390, h: 760 }); await espera(800);
const [X, Y] = await A.evaluate(() => { const v = casinha.vida; v.aplicar({ t: "auto", v: false }); for (const a of v.gente) for (const b of v.gente) if (a !== b && a.nosso && b.nosso && v.rel(a, b).casal) return [a.id, b.id]; });
const veste = (p, re) => p.evaluate(([x, re]) => new RegExp(re).test(casinha.bonecos.get(x).roupa), [X, re]);
await A.evaluate(x => { const v = casinha.vida; v.rua.naPorta = () => []; for (const p of v.gente) if (p.nosso){ v.largaTudo(p); p.s.fila = []; for (const n in p.nec) p.nec[n] = 85; p.folga = 9999; } v.e.vel = 1; v.de.get(x).nec.higiene = 40; const m = v.moveis.find(m => m.t === "chuveiro"), k = v.mapa.perto(m.x, m.z + 1, 6); const p = v.de.get(x); p.x = v.mapa.cx(k % v.mapa.w); p.z = v.mapa.cz(k / v.mapa.w | 0); v.aplicar({ t: "fazer", p: x, a: "banho", m: m.id }); }, X);
await Promise.all([A, B].map(async p => { confere(p.quem + ": de espuma no banho", await ate(() => veste(p, "\\*$"), 25)); confere(p.quem + ": saiu e se vestiu", await ate(() => veste(p, "^\\d+$"), 40)); })); await fimDois();
