const erros = []; page.on("pageerror", e => erros.push(String(e))); page.on("console", m => m.type() === "error" && erros.push(m.text()));
await abreJogo(); await para(0);
await ev(async () => { window.AP = await import("/3d/js/apuros.js?v=22"); window.CT = await import("/3d/js/catalogo.js?v=22"); window.PL = (await import("/3d/js/planta.js?v=22")).P; const v = casinha.vida; v.e.vel = 1; window.ache = u => PL.moveis.find(m => CT.usoDe(m) === u); window.solto = () => { for (const p of v.gente){ v.largaTudo(p); p.folga = 30; } }; });
const and = async (c, m) => { await para(1); return adianta(c, m); };
const alvoDe = u => ev(u => { const m = ache(u); return [m.x, m.z, m.id]; }, u);
// 5 serviço
await ev(() => { solto(); const v = casinha.vida; v.e.pocas = null; v.e.vel = 1; AP.quebra(v, ache("tv"), null); v.e.tec = { m: ache("tv").id, em: Math.floor(v.e.min) }; for (const p of v.gente) p.folga = 90; }); log("tec", await and(`v.gente.some(p => p.id === "tecnico" && p.gesto === "conserta")`, 6000)); await para(0); const t = await alvoDe("tv"); await perto(t[0], t[1], 5.5); await foto("tecnico");
await ev(() => { solto(); const v = casinha.vida; v.e.ruim = null; AP.confere(v); AP.pegaFogo(v, ache("sofa"), null); v.e.fogo.f[0].k = v.e.fogo.f[0].p = .95; AP.chamaBombeiros(v, null); v.e.fogo.bomb = Math.floor(v.e.min); for (const p of v.gente) p.pausa = 60; }); log("bomb", await and(`v.gente.some(p => p.id === "bombeira" && p.gesto === "apaga")`, 6000)); await para(0); const s = await alvoDe("sofa"); await perto(s[0], s[1], 7); await para(1); await espera(700); await para(0); await foto("bombeira");
log("erros vistos", erros.slice(0, 5)); log("falhas", falhas);
