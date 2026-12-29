// CENA="acao,a,b,am,ro,laco,t;..." fotografa cada cena de perto
const LISTA = process.env.CENA.split(";").map(l => l.split(",")); await abreJogo(); await ev(() => { window.SOLTEIRO = (a, b) => { const v = casinha.vida, R = v.rel(v.de.get(a), v.de.get(b)); R.casal = false; R.laco = null; R.ro = 0; }; });
for (const [acao, a, b, am, ro, lc, t, foco] of LISTA){
  for (const id of [a, b]) if (!(await ev(i => casinha.vida.de.has(i), id))) ok(id + " entrou", (await traz([id])).every(Boolean));
  if (lc !== "casados") await ev(([a, b]) => { for (const x of [a, b]){ const v = casinha.vida, c = v.parDe(x); if (c) { const k = LC.par(x, c), R = v.e.rel[k]; if (R){ R.casal = false; R.laco = null; R.ro = 0; } } } }, [a, b]);
  await laco(a, b, { am: +am, ro: +ro, casal: !!lc, laco: lc || null, bj: 1 });
  await ev(([a, b]) => { const v = casinha.vida; [a, b].forEach((id, i) => { const p = v.de.get(id); v.rua.solta(p); p.s.fila = []; v.limpa && !p.par && v.limpa(p); p.vaga = null; p.desliza = null; p.x = 2.9 + i * .9; p.z = 6.9; p.y = 0; p.cam = null; p.mudou = 1; for (const k in p.nec) p.nec[k] = 88; }); }, [a, b]);
  const c = await cena(a, b, acao, +t); ok(acao + " " + a + "+" + b, c.q.ok, c); const o = await ondePar(acao); if (!o) { log(JSON.stringify(await gente())); continue; }
  let px = -(o[6] - o[4]), pz = o[5] - o[3]; if (pz < 0){ px = -px; pz = -pz; } const az = Math.atan2(px, pz); await para(+(process.env.ANDA || 0)); await perto(o[0], o[1], +(foco || 5.2), Math.max(-1, Math.min(1, az)), .5); await espera(500);
  await foto("v3-" + acao + "-" + a); await para(1); await adianta(`!v.pares.some(o => o.tipo === "${acao}")`, 6000); await espera(700); await foto("v3-" + acao + "-" + a + "-fim"); log(" depois:", JSON.stringify(await ev(([a, b]) => { const v = casinha.vida, R = v.rel(v.de.get(a), v.de.get(b)); return [Math.round(R.am), Math.round(R.ro), R.laco, LC.dizLaco(R, v.nome(a), v.ficha(b))]; }, [a, b])), JSON.stringify(await ev(() => [...document.querySelectorAll("#avisos > *")].map(e => e.textContent))));
}
log("falhas", falhas);
