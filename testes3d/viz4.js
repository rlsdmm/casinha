await abreJogo();
// quanto custa montar cada corpo
log("montar corpos (ms):", JSON.stringify(await ev(async () => { const { Pessoa } = await import("/3d/js/gente.js?v=19"), { VIZINHOS } = await import("/3d/js/vizinhos.js?v=19"); const r = {}; for (const f of VIZINHOS){ const t = performance.now(); const p = new Pessoa(f); r[f.id] = Math.round(performance.now() - t); } return r; })));
if (process.env.BOLO){
  await ev(() => { const v = casinha.vida; v.e.comida = { n: 6, ate: v.e.min + 400, m: v.moveisDe ? [...v.mv.values()].find(m => m.t.startsWith("mesa") && m.t !== "mesinha").id : "", bolo: 1 }; for (const p of v.nossos()) p.nec.fome = 30; });
  const m = await ev(() => { const q = casinha.vida.mv.get(casinha.vida.e.comida.m); return [q.x, q.z, q.t]; }); log("mesa", JSON.stringify(m)); await perto(m[0], m[1], 5, .5, .7); await espera(700); await foto("v4-bolo");
  log(JSON.stringify(await adianta(`v.gente.some(p => (p.item || "").startsWith("fatia")) && v.e.comida.n <= 4`, 6000))); await espera(900); await foto("v4-bolo2"); log(JSON.stringify(await gente()), JSON.stringify(await ev(() => casinha.vida.e.comida)));
} else {
  // família cresce até 6
  for (const id of ["rafa", "livia", "caio"]) { const r = await ev(id => { const v = casinha.vida, R = v.rua; R.vem([id], "oi"); return v.de.has(id); }, id); await adianta(`v.de.get("${id}").s.pl.k === "toca"`, 6000); const e = await ev(id => { const v = casinha.vida; try { v.rua.muda(v.de.get(id), v.nossos()[0]); return v.nossos().map(p => p.id).join(); } catch (x){ return String(x.stack); } }, id); log(id, e); await espera(400); }
  await para(1); await espera(1200); await foto("v4-seis"); log("retratos", await ev(() => document.querySelectorAll("#retratos .retrato").length), "largura da página", await ev(() => [document.documentElement.scrollWidth, innerWidth, JSON.stringify(document.querySelector(".painel").getBoundingClientRect())])); const L = await ev(() => casinha.tela.fichas[5].p.id); await page.click("#retratos .retrato:last-child"); await espera(700); await foto("v4-seis2"); ok("último escolhido", (await ev(() => casinha.sel)) === L);
  // salva e reabre: os seis continuam
  await ev(() => { casinha.vida.e.vel = 0; window.dispatchEvent(new Event("pagehide")); }); await page.reload(); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 40000 }); ok("reabre com 6", (await ev(() => casinha.vida.nossos().length)) === 6); await espera(500); await foto("v4-seis3");
}
log("falhas", falhas);
