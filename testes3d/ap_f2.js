const erros = []; page.on("pageerror", e => erros.push(String(e))); page.on("console", m => m.type() === "error" && erros.push(m.text()));
await abreJogo(); await para(0);
await ev(async () => { window.AP = await import("/3d/js/apuros.js?v=19"); window.CT = await import("/3d/js/catalogo.js?v=19"); window.PL = (await import("/3d/js/planta.js?v=19")).P; const v = casinha.vida; v.e.vel = 1; window.ache = u => PL.moveis.find(m => CT.usoDe(m) === u); window.solto = () => { for (const p of v.gente){ v.largaTudo(p); p.folga = 30; } }; });
const and = async (c, m) => { await para(1); return adianta(c, m); };
const alvoDe = u => ev(u => { const m = ache(u); return [m.x, m.z, m.id]; }, u);
// 3 vazamento e quebra
for (const [u, n] of [["pia", "pia"], ["chuveiro", "chuveiro"], ["tv", "tv"]]){ const q = await alvoDe(u); await ev(u => { const v = casinha.vida, m = ache(u); v.e.ruim = null; AP.confere(v); AP.quebra(v, m, null); if (v.e.pocas && v.e.pocas[m.id]) v.e.pocas[m.id].r = .7; v.poe(v.nossos().find(p => p.idade === "adulto"), { a: "consertar", m: m.id }, true); }, u); const r = await and(`v.gente.some(p => p.gesto === "conserta")`, 4000); await para(0); await perto(q[0], q[1], 5.2); await para(1); await espera(1300); await para(0); await foto(n); log(n, r); await ev(() => { solto(); casinha.vida.e.ruim = null; casinha.vida.e.pocas = null; AP.confere(casinha.vida); }); }
log("erros vistos", erros.slice(0, 5)); log("falhas", falhas);
