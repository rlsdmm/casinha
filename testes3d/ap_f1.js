const erros = []; page.on("pageerror", e => erros.push(String(e))); page.on("console", m => m.type() === "error" && erros.push(m.text()));
await abreJogo(); await para(0);
await ev(async () => { window.AP = await import("/3d/js/apuros.js?v=28"); window.CT = await import("/3d/js/catalogo.js?v=28"); window.PL = (await import("/3d/js/planta.js?v=28")).P; const v = casinha.vida; v.e.vel = 1; window.ache = u => PL.moveis.find(m => CT.usoDe(m) === u); window.solto = () => { for (const p of v.gente){ v.largaTudo(p); p.folga = 30; } }; });
const and = async (c, m) => { await para(1); return adianta(c, m); };
const alvoDe = u => ev(u => { const m = ache(u); return [m.x, m.z, m.id]; }, u);
// 1 fogo
const f = await alvoDe("fogao"); await ev(() => { const v = casinha.vida; AP.pegaFogo(v, ache("fogao"), v.nossos()[0]); const q = v.e.fogo.f[0]; q.k = q.p = .8; }); const a1 = await and(`v.gente.some(p => p.gesto === "apaga")`, 1200); await para(0); await perto(f[0], f[1], 6.5); await para(1); await espera(1500); await para(0); await foto("fogo"); log("apaga", a1, await gente());
await and("!v.e.fogo", 9000); ok("apagou", await ev(() => !casinha.vida.e.fogo));
// 2 queimado
await ev(() => { const v = casinha.vida; v.e.ruim = { [ache("fogao").id]: { k: "queimado", d: 1 }, [ache("sofa").id]: { k: "queimado", d: 1 } }; AP.confere(v); solto(); v.e.vel = 0; }); await espera(900); await para(1); await espera(1500); await para(0); await foto("queimado"); { const s = await alvoDe("sofa"); await perto(s[0], s[1], 7); await foto("sofaq"); } 
log("erros vistos", erros.slice(0, 5)); log("falhas", falhas);
