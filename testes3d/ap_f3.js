const erros = []; page.on("pageerror", e => erros.push(String(e))); page.on("console", m => m.type() === "error" && erros.push(m.text()));
await abreJogo(); await para(0);
await ev(async () => { window.AP = await import("/3d/js/apuros.js?v=24"); window.CT = await import("/3d/js/catalogo.js?v=24"); window.PL = (await import("/3d/js/planta.js?v=24")).P; const v = casinha.vida; v.e.vel = 1; window.ache = u => PL.moveis.find(m => CT.usoDe(m) === u); window.solto = () => { for (const p of v.gente){ v.largaTudo(p); p.folga = 30; } }; });
const and = async (c, m) => { await para(1); return adianta(c, m); };
const alvoDe = u => ev(u => { const m = ache(u); return [m.x, m.z, m.id]; }, u);
// 4 secar e choque
await ev(() => { const v = casinha.vida, m = ache("pia"); v.e.pocas = { [m.id]: { x: m.x + Math.sin(m.ry) * .9, z: m.z + Math.cos(m.ry) * .9, r: .7 } }; AP.confere(v); v.poe(v.nossos().find(p => p.idade === "adulto"), { a: "secar", m: m.id }, true); }); log("seca", await and(`v.gente.some(p => p.gesto === "esfrega")`, 4000)); await para(0); const pp = await alvoDe("pia"); await perto(pp[0], pp[1], 5); await para(1); await espera(1000); await para(0); await foto("seca");
await ev(() => { solto(); const v = casinha.vida; v.poe(v.nossos().find(p => p.idade === "adulto"), { a: "choque" }, true); }); await and(`v.gente.some(p => p.gesto === "choque")`, 400); await para(1); await espera(300); await para(0); await foto("choque");
log("erros vistos", erros.slice(0, 5)); log("falhas", falhas);
