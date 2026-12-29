await abreJogo();
log(await ev(async () => { const R = await import("/3d/js/projeto.js?v=24"), PL = await import("/3d/js/planta.js?v=24"); (await import("/3d/js/casas.js?v=24")).PRONTAS.find(c => c.id === "sobrado").faz(); casinha.monta(); const v = casinha.vida, P = PL.P; v.e.vel = 0; const m = casinha.mapa, g = m.regiao(6.5, 11), r = []; for (const f of P.moveis){ const o = v.opcoes("lia", { movel: f.id }).concat(v.opcoes("caca", { movel: f.id })); for (const q of o) if (/chegar/.test(q.motivo || "")) r.push(f.id + ":" + q.a); const e = R.cabe(f, new Set([f.id, ...R.filhosDe(f.id).map(f => f.id)])); if (e) r.push(f.id + " " + e); } return JSON.stringify({ r, com: P.comodos.map(c => c.tipo), reg: P.comodos.map(c => m.regiao((c.r[0] + c.r[2]) / 2, (c.r[1] + c.r[3]) / 2)), g }); }));
await ev(() => casinha.vista(1)); await espera(1200); await foto("sob4-cima");
await page.click("#rua"); await espera(5000); await foto("sob4-rua"); await ev(() => { const b = casinha.bairro, c = casinha.cam; const q = b.maq.casas; }); 
await perto(6, 6, 24, .5, .6); await espera(1500); await foto("sob4-perto");
await perto(6, 6, 24, 3.4, .7); await espera(1500); await foto("sob4-tras");
